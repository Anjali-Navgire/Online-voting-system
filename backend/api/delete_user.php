<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

$user_id  = (int)($data['user_id']  ?? 0);
$admin_id = (int)($data['admin_id'] ?? 0);

if (!$user_id) {
    echo json_encode(["success" => false, "message" => "User ID required."]);
    exit();
}

// Verify admin
$stmt = $pdo->prepare("SELECT role FROM users WHERE id = ?");
$stmt->execute([$admin_id]);
$admin = $stmt->fetch();

if (!$admin || $admin['role'] !== 'admin') {
    echo json_encode(["success" => false, "message" => "Unauthorized."]);
    exit();
}

// Prevent self-deletion
if ($user_id === $admin_id) {
    echo json_encode(["success" => false, "message" => "You cannot delete your own account."]);
    exit();
}

$stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
$stmt->execute([$user_id]);

echo json_encode([
    "success" => true,
    "message" => "User deleted successfully."
]);