<?php
/**
 * Run once via CLI (`php backend/seed_admin.php`) or browser to seed the Admin account:
 *   Username: admin (email: admin@waylanka.lk)
 *   Password: admin@123
 */

require_once __DIR__ . '/config.php';

$stmt = $pdo->prepare(
    'INSERT INTO users (name, email, password_hash, role)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role)'
);

$stmt->execute([
    'WayLanka Admin',
    'admin@waylanka.lk',
    password_hash('admin@123', PASSWORD_BCRYPT),
    'admin',
]);

jsonResponse(['ok' => true, 'message' => 'WayLanka Admin account seeded (username: admin).']);
