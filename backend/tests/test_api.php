<?php

$base = 'http://localhost:8000';
$ok = 0;
$ko = 0;

function check(string $nom, bool $condition, string $detail = ''): void
{
    global $ok, $ko;
    if ($condition) {
        $ok++;
        echo "[OK] $nom\n";
        return;
    }
    $ko++;
    echo "[KO] $nom" . ($detail !== '' ? " :: $detail" : '') . "\n";
}

function api(string $method, string $path, ?array $body = null, ?string $token = null): array
{
    global $base;
    $headers = "Content-Type: application/json\r\n";
    if ($token) {
        $headers .= "Authorization: Bearer $token\r\n";
    }
    $opts = [
        'http' => [
            'method' => $method,
            'header' => $headers,
            'ignore_errors' => true,
            'content' => $body === null ? '' : json_encode($body),
        ],
    ];
    $raw = file_get_contents($base . $path, false, stream_context_create($opts));
    $status = 0;
    if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) {
        $status = (int) $m[1];
    }
    return [$status, json_decode((string) $raw, true) ?: []];
}

[$status, $health] = api('GET', '/api/health');
check('Health API', $status === 200 && !empty($health['ok']));

[$status, $login] = api('POST', '/api/login', ['email' => 'responsable@demo.local', 'password' => 'demo123']);
check('Login responsable', $status === 200 && !empty($login['token']));
$token = $login['token'] ?? '';

[$status, $close] = api('POST', '/api/tickets/2/close', [], $token);
check(
    'Cloture trop tot refusee',
    $status === 400 && (($close['error'] ?? '') !== ''),
    json_encode($close)
);

[$status, $priority] = api('PATCH', '/api/tickets/2/priority', ['priorite' => 'Haute'], $token);
$ticket = $priority['ticket'] ?? [];
$creation = strtotime($ticket['dateCreation'] ?? '');
$echeance = strtotime($ticket['echeance'] ?? '');
check('Route PDF /priority', $status === 200 && ($ticket['priorite'] ?? '') === 'Haute');
check('Recalcul echeance apres priorite', $creation > 0 && ($echeance - $creation) === 8 * 3600);

[$status, $assign] = api('PATCH', '/api/tickets/2/assign', ['technicienId' => 3], $token);
check('Route PDF /assign', $status === 200 && (($assign['ticket']['statut'] ?? '') === 'Affecte'));

[$status, $comments] = api('GET', '/api/tickets/2/comments', null, $token);
check('Route PDF /comments', $status === 200 && isset($comments['comments']));

[$status, $history] = api('GET', '/api/tickets/2/history', null, $token);
check('Route PDF /history', $status === 200 && isset($history['history']));

[$status, $stats] = api('GET', '/api/stats', null, $token);
check('Stats ouverts / critiques / retards', $status === 200 && isset($stats['ouverts'], $stats['critiques'], $stats['retards']));

echo "\nResultat : $ok OK, $ko KO\n";
exit($ko === 0 ? 0 : 1);
