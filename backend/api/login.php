<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Invalid request."]);
    exit();
}

$email    = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if (!$email || !$password) {
    echo json_encode(["success" => false, "message" => "Email and password are required."]);
    exit();
}

$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    echo json_encode(["success" => false, "message" => "No account found with this email."]);
    exit();
}

if (!password_verify($password, $user['password'])) {
    echo json_encode(["success" => false, "message" => "Incorrect password."]);
    exit();
}

$_SESSION['user_id'] = $user['id'];
$_SESSION['role']    = $user['role'];
$_SESSION['name']    = $user['full_name'];

echo json_encode([
    "success" => true,
    "message" => "Login successful.",
    "user" => [
        "id"         => (int)$user['id'],
        "full_name"  => $user['full_name'],
        "email"      => $user['email'],
        "role"       => $user['role'],
        "department" => $user['department'] ?? '',
        "student_id" => $user['student_id'] ?? '',
    ]
]);