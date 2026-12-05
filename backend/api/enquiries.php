<?php
/**
 * WayLanka Enquiries API
 * GET    /api/enquiries.php        (Admin: all enquiries | User: own enquiries)
 * POST   /api/enquiries.php        (Public: submit enquiry)
 * PATCH  /api/enquiries.php?id=1   (Admin: update status)
 * DELETE /api/enquiries.php?id=1   (Admin: delete enquiry)
 */

require_once __DIR__ . '/../config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $user = getAuthenticatedUser($pdo);
    if (!$user) {
        jsonResponse(['ok' => false, 'error' => 'Authentication required.'], 401);
    }

    if ($user['role'] === 'admin') {
        $stmt = $pdo->query(
            'SELECT id, full_name AS fullName, email, interest, themes, message, status,
                    DATE_FORMAT(created_at, "%Y-%m-%d %H:%i") AS createdAt
             FROM enquiries ORDER BY created_at DESC'
        );
        jsonResponse(['ok' => true, 'enquiries' => $stmt->fetchAll()]);
    }

    $stmt = $pdo->prepare(
        'SELECT id, full_name AS fullName, email, interest, themes, message, status,
                DATE_FORMAT(created_at, "%Y-%m-%d %H:%i") AS createdAt
         FROM enquiries WHERE email = ? ORDER BY created_at DESC'
    );
    $stmt->execute([$user['email']]);
    jsonResponse(['ok' => true, 'enquiries' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $body = getJsonBody();
    $fullName = trim($body['fullName'] ?? '');
    $email = strtolower(trim($body['email'] ?? ''));
    $interest = trim($body['interest'] ?? 'Custom Sri Lanka Itinerary');
    $themes = is_array($body['themes'] ?? null) ? implode(', ', $body['themes']) : (string)($body['themes'] ?? '');
    $message = trim($body['message'] ?? '');

    if (strlen($fullName) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($message) < 10) {
        jsonResponse(['ok' => false, 'error' => 'Invalid enquiry payload.'], 422);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO enquiries (full_name, email, interest, themes, message, status)
         VALUES (?, ?, ?, ?, ?, "New")'
    );
    $stmt->execute([$fullName, $email, $interest, $themes, $message]);

    jsonResponse([
        'ok' => true,
        'enquiry' => [
            'id' => (int)$pdo->lastInsertId(),
            'fullName' => $fullName,
            'email' => $email,
            'interest' => $interest,
            'themes' => $themes,
            'message' => $message,
            'status' => 'New',
            'createdAt' => date('Y-m-d H:i'),
        ],
    ], 201);
}

if ($method === 'PATCH') {
    requireAdmin($pdo);
    $id = (int)($_GET['id'] ?? 0);
    $body = getJsonBody();
    $status = $body['status'] ?? '';

    if (!$id || !in_array($status, ['New', 'Contacted', 'Booked'], true)) {
        jsonResponse(['ok' => false, 'error' => 'Invalid enquiry ID or status.'], 422);
    }

    $stmt = $pdo->prepare('UPDATE enquiries SET status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);
    jsonResponse(['ok' => true]);
}

if ($method === 'DELETE') {
    requireAdmin($pdo);
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) {
        jsonResponse(['ok' => false, 'error' => 'Invalid enquiry ID.'], 422);
    }
    $stmt = $pdo->prepare('DELETE FROM enquiries WHERE id = ?');
    $stmt->execute([$id]);
    jsonResponse(['ok' => true]);
}

jsonResponse(['ok' => false, 'error' => 'Method not allowed.'], 405);
