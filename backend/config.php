<?php
/**
 * WayLanka PHP 8 + PDO MySQL Configuration & Helpers
 */

header('Content-Type: application/json; charset=utf-8');

// Allow frontend dev & production origins (tighten in production to your exact domain)
$allowedOrigin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header("Access-Control-Allow-Origin: {$allowedOrigin}");
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Database credentials (configure via environment variables or edit directly for XAMPP/cPanel)
$DB_HOST = getenv('WAYLANKA_DB_HOST') ?: '127.0.0.1';
$DB_NAME = getenv('WAYLANKA_DB_NAME') ?: 'waylanka_db';
$DB_USER = getenv('WAYLANKA_DB_USER') ?: 'root';
$DB_PASS = getenv('WAYLANKA_DB_PASS') ?: '';

try {
    $pdo = new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Database connection failed. Check backend/config.php.']);
    exit;
}

function jsonResponse(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody(): array {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw ?: '{}', true);
    return is_array($decoded) ? $decoded : [];
}

function getBearerToken(): ?string {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!$auth && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (preg_match('/Bearer\s+([a-zA-Z0-9]+)/', $auth, $matches)) {
        return $matches[1];
    }
    return null;
}

function getAuthenticatedUser(PDO $pdo): ?array {
    $token = getBearerToken();
    if (!$token) {
        return null;
    }
    $stmt = $pdo->prepare(
        'SELECT u.id, u.name, u.email, u.role, DATE_FORMAT(u.created_at, "%Y-%m-%d") AS joinedAt
         FROM user_sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token = ? AND s.expires_at > NOW()
         LIMIT 1'
    );
    $stmt->execute([$token]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function requireAdmin(PDO $pdo): array {
    $user = getAuthenticatedUser($pdo);
    if (!$user || $user['role'] !== 'admin') {
        jsonResponse(['ok' => false, 'error' => 'Admin authorization required.'], 403);
    }
    return $user;
}
