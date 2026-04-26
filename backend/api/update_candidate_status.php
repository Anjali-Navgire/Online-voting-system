<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

$candidate_id = (int)($data['candidate_id'] ?? 0);
$status       = $data['status'] ?? '';
$admin_id     = (int)($data['admin_id'] ?? 0);

if (!$candidate_id || !in_array($status, ['approved', 'rejected', 'pending'])) {
    echo json_encode(["success" => false, "message" => "Invalid data."]);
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

$stmt = $pdo->prepare("UPDATE candidates SET status = ? WHERE id = ?");
$stmt->execute([$status, $candidate_id]);

echo json_encode([
    "success" => true,
    "message" => "Candidate status updated to " . ucfirst($status)
]);