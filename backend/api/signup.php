<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Invalid request data."]);
    exit();
}

$full_name  = trim($data['full_name'] ?? '');
$email      = strtolower(trim($data['email'] ?? ''));
$password   = $data['password'] ?? '';
$role       = $data['role'] ?? 'student';
$student_id = trim($data['student_id'] ?? '');
$department = trim($data['department'] ?? '');

// Validation
if (!$full_name || !$email || !$password) {
    echo json_encode(["success" => false, "message" => "Name, email and password are required."]);
    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["success" => false, "message" => "Please enter a valid email address."]);
    exit();
}

if (strlen($password) < 6) {
    echo json_encode(["success" => false, "message" => "Password must be at least 6 characters."]);
    exit();
}

if (!in_array($role, ['admin', 'student'])) {
    echo json_encode(["success" => false, "message" => "Invalid role."]);
    exit();
}

// Check duplicate email
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    echo json_encode(["success" => false, "message" => "This email is already registered."]);
    exit();
}

// Hash password and insert
$hashed = password_hash($password, PASSWORD_BCRYPT);

$stmt = $pdo->prepare("
    INSERT INTO users (full_name, email, password, role, student_id, department)
    VALUES (?, ?, ?, ?, ?, ?)
");
$stmt->execute([$full_name, $email, $hashed, $role, $student_id, $department]);

echo json_encode([
    "success" => true,
    "message" => "Account created successfully! Please log in."
]);