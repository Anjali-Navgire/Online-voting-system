<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Invalid request."]);
    exit();
}

$voter_id     = (int)($data['voter_id']     ?? 0);
$candidate_id = (int)($data['candidate_id'] ?? 0);
$position_id  = (int)($data['position_id']  ?? 0);

if (!$voter_id || !$candidate_id || !$position_id) {
    echo json_encode(["success" => false, "message" => "All fields are required."]);
    exit();
}

// Verify voter is a student
$stmt = $pdo->prepare("SELECT role FROM users WHERE id = ?");
$stmt->execute([$voter_id]);
$voter = $stmt->fetch();

if (!$voter || $voter['role'] !== 'student') {
    echo json_encode(["success" => false, "message" => "Only students can vote."]);
    exit();
}

// Check already voted for this position
$stmt = $pdo->prepare("SELECT id FROM votes WHERE voter_id = ? AND position_id = ?");
$stmt->execute([$voter_id, $position_id]);
if ($stmt->fetch()) {
    echo json_encode(["success" => false, "message" => "You have already voted for this position."]);
    exit();
}

// Verify candidate exists and is approved
$stmt = $pdo->prepare("SELECT id FROM candidates WHERE id = ? AND position_id = ? AND status = 'approved'");
$stmt->execute([$candidate_id, $position_id]);
if (!$stmt->fetch()) {
    echo json_encode(["success" => false, "message" => "Invalid candidate."]);
    exit();
}

// Check election is open
$stmt = $pdo->query("SELECT is_voting_open FROM election_settings ORDER BY id DESC LIMIT 1");
$settings = $stmt->fetch();
if ($settings && !$settings['is_voting_open']) {
    echo json_encode(["success" => false, "message" => "Voting is currently closed."]);
    exit();
}

// Cast vote
$stmt = $pdo->prepare("INSERT INTO votes (voter_id, candidate_id, position_id) VALUES (?, ?, ?)");
$stmt->execute([$voter_id, $candidate_id, $position_id]);

echo json_encode([
    "success" => true,
    "message" => "Your vote has been cast successfully!"
]);