<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$admin_id = (int)($_GET['admin_id'] ?? 0);

// Verify admin
$stmt = $pdo->prepare("SELECT role FROM users WHERE id = ?");
$stmt->execute([$admin_id]);
$admin = $stmt->fetch();

if (!$admin || $admin['role'] !== 'admin') {
    echo json_encode(["success" => false, "message" => "Unauthorized."]);
    exit();
}

$stmt = $pdo->query("
    SELECT id, full_name, email, role, student_id, department, created_at
    FROM users
    ORDER BY role ASC, created_at DESC
");
$users = $stmt->fetchAll();

echo json_encode([
    "success" => true,
    "users"   => $users
]);