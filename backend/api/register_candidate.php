<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Invalid request."]);
    exit();
}

$user_id     = (int)($data['user_id'] ?? 0);
$position_id = (int)($data['position_id'] ?? 0);
$manifesto   = trim($data['manifesto'] ?? '');

if (!$user_id || !$position_id) {
    echo json_encode(["success" => false, "message" => "User and position are required."]);
    exit();
}

if (strlen($manifesto) < 20) {
    echo json_encode(["success" => false, "message" => "Manifesto must be at least 20 characters."]);
    exit();
}

// Check user is a student
$stmt = $pdo->prepare("SELECT role FROM users WHERE id = ?");
$stmt->execute([$user_id]);
$user = $stmt->fetch();

if (!$user || $user['role'] !== 'student') {
    echo json_encode(["success" => false, "message" => "Only students can register as candidates."]);
    exit();
}

// Check position exists
$stmt = $pdo->prepare("SELECT id FROM positions WHERE id = ? AND is_active = 1");
$stmt->execute([$position_id]);
if (!$stmt->fetch()) {
    echo json_encode(["success" => false, "message" => "Invalid position."]);
    exit();
}

// Check already registered for this position
$stmt = $pdo->prepare("SELECT id, status FROM candidates WHERE user_id = ? AND position_id = ?");
$stmt->execute([$user_id, $position_id]);
$existing = $stmt->fetch();

if ($existing) {
    $status = ucfirst($existing['status']);
    echo json_encode(["success" => false, "message" => "You already registered for this position. Status: $status"]);
    exit();
}

// Insert candidate
$stmt = $pdo->prepare("INSERT INTO candidates (user_id, position_id, manifesto) VALUES (?, ?, ?)");
$stmt->execute([$user_id, $position_id, $manifesto]);

echo json_encode([
    "success" => true,
    "message" => "Successfully registered! Waiting for admin approval."
]);