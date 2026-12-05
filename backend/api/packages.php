<?php
/**
 * WayLanka Travel Packages API
 * GET /api/packages.php       (Public: list travel packages)
 * PUT /api/packages.php?id=x  (Admin: update package title, duration, price, suitability)
 */

require_once __DIR__ . '/../config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query(
        'SELECT id, title, duration, suitability, description,
                illustrative_price AS illustrativePrice, image, featured
         FROM packages'
    );
    jsonResponse(['ok' => true, 'packages' => $stmt->fetchAll()]);
}

if ($method === 'PUT') {
    requireAdmin($pdo);
    $id = trim($_GET['id'] ?? '');
    $body = getJsonBody();

    if (!$id) {
        jsonResponse(['ok' => false, 'error' => 'Package ID is required.'], 422);
    }

    $stmt = $pdo->prepare(
        'UPDATE packages
         SET title = COALESCE(?, title),
             duration = COALESCE(?, duration),
             suitability = COALESCE(?, suitability),
             illustrative_price = COALESCE(?, illustrative_price)
         WHERE id = ?'
    );
    $stmt->execute([
        $body['title'] ?? null,
        $body['duration'] ?? null,
        $body['suitability'] ?? null,
        $body['illustrativePrice'] ?? null,
        $id,
    ]);

    jsonResponse(['ok' => true]);
}

jsonResponse(['ok' => false, 'error' => 'Method not allowed.'], 405);
