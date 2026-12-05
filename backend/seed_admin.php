<?php
/**
 * Run once via CLI (`php backend/seed_admin.php`) or browser to seed real bcrypt passwords:
 *   Admin:     admin@waylanka.lk      / Admin@123
 *   Traveller: traveller@waylanka.lk  / Travel@123
 */

require_once __DIR__ . '/config.php';

$accounts = [
    ['WayLanka Admin', 'admin@waylanka.lk', 'Admin@123', 'admin'],
    ['Kasun Perera', 'traveller@waylanka.lk', 'Travel@123', 'user'],
];

$stmt = $pdo->prepare(
    'INSERT INTO users (name, email, password_hash, role)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role)'
);

foreach ($accounts as [$name, $email, $plain, $role]) {
    $stmt->execute([$name, $email, password_hash($plain, PASSWORD_BCRYPT), $role]);
}

jsonResponse(['ok' => true, 'message' => 'Seeded Admin (admin@waylanka.lk / Admin@123) and Traveller (traveller@waylanka.lk / Travel@123).']);
