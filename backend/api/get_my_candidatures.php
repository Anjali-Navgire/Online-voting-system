<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$user_id = (int)($_GET['user_id'] ?? 0);

if (!$user_id) {
    echo json_encode(["success" => false, "message" => "User ID required."]);
    exit();
}

$stmt = $pdo->prepare("
    SELECT c.id, c.manifesto, c.status, c.registered_at,
           p.title as position_title, p.description as position_desc
    FROM candidates c
    JOIN positions p ON c.position_id = p.id
    WHERE c.user_id = ?
    ORDER BY c.registered_at DESC
");
$stmt->execute([$user_id]);
$candidatures = $stmt->fetchAll();

echo json_encode([
    "success" => true,
    "candidatures" => $candidatures
]);