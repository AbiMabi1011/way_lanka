<?php
/**
 * WayLanka Authentication API
 * POST /api/auth.php?action=register | login | logout
 * GET  /api/auth.php?action=me | users (admin only)
 */

require_once __DIR__ . '/../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'me') {
    $user = getAuthenticatedUser($pdo);
    if (!$user) {
        jsonResponse(['ok' => false, 'user' => null], 401);
    }
    jsonResponse(['ok' => true, 'user' => $user]);
}

if ($method === 'GET' && $action === 'users') {
    requireAdmin($pdo);
    $stmt = $pdo->query(
        'SELECT id, name, email, role, DATE_FORMAT(created_at, "%Y-%m-%d") AS joinedAt
         FROM users ORDER BY created_at DESC'
    );
    jsonResponse(['ok' => true, 'users' => $stmt->fetchAll()]);
}

if ($method === 'POST' && $action === 'register') {
    $body = getJsonBody();
    $name = trim($body['name'] ?? '');
    $email = strtolower(trim($body['email'] ?? ''));
    $password = (string)($body['password'] ?? '');

    if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
        jsonResponse(['ok' => false, 'error' => 'Provide a valid name, email, and 6+ char password.'], 422);
    }

    $check = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $check->execute([$email]);
    if ($check->fetch()) {
        jsonResponse(['ok' => false, 'error' => 'An account with this email already exists.'], 409);
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, "user")');
    $insert->execute([$name, $email, $hash]);
    $userId = (int)$pdo->lastInsertId();

    $token = bin2hex(random_bytes(32));
    $sess = $pdo->prepare('INSERT INTO user_sessions (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 14 DAY))');
    $sess->execute([$userId, $token]);

    jsonResponse([
        'ok' => true,
        'token' => $token,
        'user' => [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'role' => 'user',
            'joinedAt' => date('Y-m-d'),
        ],
    ], 201);
}

if ($method === 'POST' && $action === 'login') {
    $body = getJsonBody();
    $identifier = strtolower(trim($body['email'] ?? $body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');

    // Allow admin login with username "admin" as well as email
    $lookupEmail = ($identifier === 'admin') ? 'admin@waylanka.lk' : $identifier;

    $stmt = $pdo->prepare(
        'SELECT id, name, email, password_hash, role, DATE_FORMAT(created_at, "%Y-%m-%d") AS joinedAt
         FROM users WHERE email = ? LIMIT 1'
    );
    $stmt->execute([$lookupEmail]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($password, $row['password_hash'])) {
        jsonResponse(['ok' => false, 'error' => 'Invalid username/email or password.'], 401);
    }

    $token = bin2hex(random_bytes(32));
    $sess = $pdo->prepare('INSERT INTO user_sessions (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 14 DAY))');
    $sess->execute([$row['id'], $token]);

    jsonResponse([
        'ok' => true,
        'token' => $token,
        'user' => [
            'id' => (int)$row['id'],
            'name' => $row['name'],
            'email' => $row['email'],
            'role' => $row['role'],
            'joinedAt' => $row['joinedAt'],
        ],
    ]);
}

if ($method === 'POST' && $action === 'logout') {
    $token = getBearerToken();
    if ($token) {
        $del = $pdo->prepare('DELETE FROM user_sessions WHERE token = ?');
        $del->execute([$token]);
    }
    jsonResponse(['ok' => true]);
}

jsonResponse(['ok' => false, 'error' => 'Invalid auth endpoint action.'], 400);
