<?php

require_once __DIR__ . '/sla.php';

function config(): array
{
    static $config = null;
    if ($config === null) {
        $config = require __DIR__ . '/config.php';
    }
    return $config;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = config();
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
            $c['db_host'],
            $c['db_port'],
            $c['db_name']
        );
        $pdo = new PDO($dsn, $c['db_user'], $c['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
    return $pdo;
}

function cors(): void
{
    $origin = config()['frontend_origin'];
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
    header('Content-Type: application/json; charset=utf-8');
}

function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function respond($data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $status = 400): void
{
    respond(['error' => $message], $status);
}

function iso(?string $value): ?string
{
    if (!$value) {
        return null;
    }
    return date('c', strtotime($value));
}

function public_user(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'nom' => $row['nom'],
        'prenom' => $row['prenom'],
        'email' => $row['email'],
        'role' => $row['role'],
    ];
}

function piece_jointe(array $ticket): ?array
{
    if (empty($ticket['piece_nom']) || empty($ticket['piece_chemin'])) {
        return null;
    }
    $path = config()['upload_dir'] . '/' . $ticket['piece_chemin'];
    if (!is_file($path)) {
        return null;
    }
    $type = $ticket['piece_type'] ?: 'application/octet-stream';
    $data = base64_encode((string) file_get_contents($path));
    return [
        'nom' => $ticket['piece_nom'],
        'type' => $type,
        'dataUrl' => 'data:' . $type . ';base64,' . $data,
    ];
}

function public_ticket(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'titre' => $row['titre'],
        'description' => $row['description'],
        'statut' => $row['statut'],
        'priorite' => $row['priorite'],
        'auteurId' => (int) $row['auteur_id'],
        'technicienId' => $row['technicien_id'] !== null ? (int) $row['technicien_id'] : null,
        'auteur' => (int) $row['auteur_id'],
        'technicien' => $row['technicien_id'] !== null ? (int) $row['technicien_id'] : null,
        'dateCreation' => iso($row['date_creation']),
        'dateResolution' => iso($row['date_resolution']),
        'slaFige' => $row['sla_fige'],
        'echeance' => !empty($row['echeance']) ? iso($row['echeance']) : echeance_iso($row),
        'etatSla' => etat_sla($row),
        'pieceJointe' => piece_jointe($row),
    ];
}

function bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/Bearer\s+(\S+)/i', $header, $m)) {
        return $m[1];
    }
    return null;
}

function current_user(): array
{
    $token = bearer_token();
    if (!$token) {
        fail('Connexion requise.', 401);
    }
    $stmt = db()->prepare(
        'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > NOW()'
    );
    $stmt->execute([$token]);
    $user = $stmt->fetch();
    if (!$user) {
        fail('Session invalide ou expiree.', 401);
    }
    return $user;
}

function require_role(array $user, array $roles): void
{
    if (!in_array($user['role'], $roles, true)) {
        fail('Action non autorisee pour ce role.', 403);
    }
}

function find_user(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function find_ticket(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM tickets WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function can_see_ticket(array $user, array $ticket): bool
{
    if ($user['role'] === 'employe') {
        return (int) $ticket['auteur_id'] === (int) $user['id'];
    }
    if ($user['role'] === 'technicien') {
        return (int) $ticket['technicien_id'] === (int) $user['id'];
    }
    return true;
}

function require_ticket(array $user, int $id): array
{
    $ticket = find_ticket($id);
    if (!$ticket) {
        fail('Ticket introuvable.', 404);
    }
    if (!can_see_ticket($user, $ticket)) {
        fail('Ce ticket ne vous est pas accessible.', 403);
    }
    return $ticket;
}

function user_name(?int $id): string
{
    if (!$id) {
        return 'Non affecte';
    }
    $user = find_user($id);
    return $user ? $user['prenom'] . ' ' . $user['nom'] : '#' . $id;
}

function add_event(int $ticketId, int $auteurId, string $action): void
{
    $stmt = db()->prepare('INSERT INTO events (ticket_id, auteur_id, action, date_event) VALUES (?, ?, ?, NOW())');
    $stmt->execute([$ticketId, $auteurId, $action]);
}

function notify_ticket(array $ticket, int $actorId, string $message): void
{
    $ids = [];
    $ids[(int) $ticket['auteur_id']] = true;
    if (!empty($ticket['technicien_id'])) {
        $ids[(int) $ticket['technicien_id']] = true;
    }
    $staff = db()->query("SELECT id FROM users WHERE role IN ('responsable', 'admin')")->fetchAll();
    foreach ($staff as $row) {
        $ids[(int) $row['id']] = true;
    }
    unset($ids[$actorId]);

    $stmt = db()->prepare(
        'INSERT INTO notifications (user_id, ticket_id, titre, message, date_notif, lu) VALUES (?, ?, ?, ?, NOW(), 0)'
    );
    foreach (array_keys($ids) as $userId) {
        $stmt->execute([$userId, $ticket['id'], $ticket['titre'], $message]);
    }
}

function save_attachment(?array $piece): array
{
    if (!$piece) {
        return [null, null, null];
    }
    $nom = trim((string) ($piece['nom'] ?? ''));
    $dataUrl = (string) ($piece['dataUrl'] ?? '');
    if ($nom === '' || $dataUrl === '') {
        fail('Piece jointe incomplete.');
    }
    if (!preg_match('#^data:([^;]+);base64,(.+)$#', $dataUrl, $m)) {
        fail('Piece jointe invalide.');
    }
    $binary = base64_decode($m[2], true);
    if ($binary === false) {
        fail('Piece jointe illisible.');
    }
    if (strlen($binary) > config()['max_upload_bytes']) {
        fail('La piece jointe doit faire moins de 1,5 Mo.');
    }
    $dir = config()['upload_dir'];
    if (!is_dir($dir)) {
        mkdir($dir, 0777, true);
    }
    $type = (new finfo(FILEINFO_MIME_TYPE))->buffer($binary);
    if (!in_array($type, ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf'], true)) {
        fail('Format de piece jointe non autorise.');
    }
    $filename = bin2hex(random_bytes(16)) . '.bin';
    if (file_put_contents($dir . '/' . $filename, $binary, LOCK_EX) !== strlen($binary)) {
        fail('Impossible d’enregistrer la piece jointe.', 500);
    }
    return [$nom, $type, $filename];
}
