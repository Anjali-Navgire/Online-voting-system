<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$voter_id = (int)($_GET['voter_id'] ?? 0);

if (!$voter_id) {
    echo json_encode(["success" => false, "message" => "Voter ID required."]);
    exit();
}

$stmt = $pdo->prepare("
    SELECT v.id, v.candidate_id, v.position_id, v.voted_at,
           u.full_name as candidate_name,
           p.title     as position_title
    FROM votes v
    JOIN candidates c ON v.candidate_id = c.id
    JOIN users u      ON c.user_id      = u.id
    JOIN positions p  ON v.position_id  = p.id
    WHERE v.voter_id = ?
    ORDER BY v.voted_at DESC
");
$stmt->execute([$voter_id]);
$votes = $stmt->fetchAll();

echo json_encode([
    "success" => true,
    "votes"   => $votes
]);