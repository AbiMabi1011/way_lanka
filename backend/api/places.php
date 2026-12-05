<?php
/**
 * WayLanka Custom Places API (Admin-Managed Additions to the 206-Place Atlas)
 * GET    /api/places.php       (Public: list admin-added places)
 * POST   /api/places.php       (Admin: add new Sri Lankan place)
 * DELETE /api/places.php?id=1  (Admin: delete custom place)
 */

require_once __DIR__ . '/../config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query(
        'SELECT id, province_id AS provinceId, district_id AS districtId,
                name, category, description, image
         FROM custom_places ORDER BY created_at DESC'
    );
    jsonResponse(['ok' => true, 'places' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    requireAdmin($pdo);
    $body = getJsonBody();
    $provinceId = trim($body['provinceId'] ?? '');
    $districtId = trim($body['districtId'] ?? '');
    $name = trim($body['name'] ?? '');
    $category = trim($body['category'] ?? 'Featured Place');
    $description = trim($body['description'] ?? '');
    $image = trim($body['image'] ?? '/images/hero-sri-lanka.jpg');

    if (!$provinceId || !$districtId || !$name || !$description) {
        jsonResponse(['ok' => false, 'error' => 'Province, district, name, and description are required.'], 422);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO custom_places (province_id, district_id, name, category, description, image)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$provinceId, $districtId, $name, $category, $description, $image]);

    jsonResponse([
        'ok' => true,
        'place' => [
            'id' => (int)$pdo->lastInsertId(),
            'provinceId' => $provinceId,
            'districtId' => $districtId,
            'name' => $name,
            'category' => $category,
            'description' => $description,
            'image' => $image,
        ],
    ], 201);
}

if ($method === 'DELETE') {
    requireAdmin($pdo);
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) {
        jsonResponse(['ok' => false, 'error' => 'Invalid place ID.'], 422);
    }
    $stmt = $pdo->prepare('DELETE FROM custom_places WHERE id = ?');
    $stmt->execute([$id]);
    jsonResponse(['ok' => true]);
}

jsonResponse(['ok' => false, 'error' => 'Method not allowed.'], 405);
