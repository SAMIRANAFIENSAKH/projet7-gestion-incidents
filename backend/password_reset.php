<?php

function request_password_reset(array $input): void
{
    $sender = getenv('INCIDENTDESK_RESET_FROM');
    if ($sender === false || !filter_var($sender, FILTER_VALIDATE_EMAIL)) {
        fail('La récupération par e-mail est indisponible. Contactez un administrateur.', 503);
    }

    $email = strtolower(trim((string) ($input['email'] ?? '')));
    if (strlen($email) > 160 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('Saisissez une adresse e-mail valide.');
    }

    $db = db();
    $db->beginTransaction();
    try {
        $lookup = $db->prepare('SELECT id, email FROM users WHERE email = ? FOR UPDATE');
        $lookup->execute([$email]);
        $user = $lookup->fetch();

        if ($user) {
            $recent = $db->prepare(
                'SELECT 1 FROM password_resets WHERE user_id = ? AND requested_at > NOW() - INTERVAL 2 MINUTE'
            );
            $recent->execute([$user['id']]);

            if (!$recent->fetchColumn()) {
                $token = bin2hex(random_bytes(32));
                $save = $db->prepare(
                    'INSERT INTO password_resets (user_id, token_hash, requested_at, expires_at)
                     VALUES (?, ?, NOW(), NOW() + INTERVAL 30 MINUTE)
                     ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash),
                       requested_at = VALUES(requested_at), expires_at = VALUES(expires_at)'
                );
                $save->execute([$user['id'], hash('sha256', $token)]);
            }
        }
        $db->commit();
    } catch (Throwable $error) {
        $db->rollBack();
        throw $error;
    }

    if (isset($token)) {
        $url = rtrim(config()['frontend_origin'], '/') . '/mot-de-passe-oublie#token=' . $token;
        $message = "Une réinitialisation a été demandée pour IncidentDesk.\n\n"
            . "Ouvrez ce lien dans les 30 minutes :\n" . $url . "\n\n"
            . "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.";
        if (!@mail($user['email'], 'IncidentDesk - Recuperation du mot de passe', $message, [
            'From' => $sender,
            'Content-Type' => 'text/plain; charset=UTF-8',
        ])) {
            error_log('IncidentDesk : le transport e-mail a refusé un message de récupération.');
        }
    }

    respond(['ok' => true], 202);
}

function confirm_password_reset(array $input): void
{
    $token = (string) ($input['token'] ?? '');
    $password = (string) ($input['password'] ?? '');
    if (!preg_match('/\A[0-9a-f]{64}\z/', $token)) {
        fail('Ce lien de récupération est invalide ou expiré.');
    }
    if (strlen($password) < 12 || strlen($password) > 72 || str_contains($password, "\0")) {
        fail('Choisissez un mot de passe d’au moins 12 caractères et de 72 octets au maximum.');
    }

    $db = db();
    $tokenHash = hash('sha256', $token);
    $lookup = $db->prepare('SELECT user_id FROM password_resets WHERE token_hash = ? AND expires_at > NOW()');
    $lookup->execute([$tokenHash]);
    $userId = $lookup->fetchColumn();
    if (!$userId) {
        fail('Ce lien de récupération est invalide ou expiré.');
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $db->beginTransaction();
    try {
        // Même ordre de verrouillage que lors de la création d'un lien.
        $lock = $db->prepare('SELECT id FROM users WHERE id = ? FOR UPDATE');
        $lock->execute([$userId]);
        $consume = $db->prepare(
            'DELETE FROM password_resets WHERE user_id = ? AND token_hash = ? AND expires_at > NOW()'
        );
        $consume->execute([$userId, $tokenHash]);
        if ($consume->rowCount() !== 1) {
            $db->rollBack();
            fail('Ce lien de récupération est invalide ou expiré.');
        }

        $update = $db->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
        $update->execute([$passwordHash, $userId]);
        $logout = $db->prepare('DELETE FROM sessions WHERE user_id = ?');
        $logout->execute([$userId]);
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $error;
    }

    respond(['ok' => true]);
}
