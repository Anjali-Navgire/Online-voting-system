<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$stmt = $pdo->query("
    SELECT c.id, c.manifesto, c.position_id,
           u.full_name, u.student_id, u.department,
           p.title as position_title
    FROM candidates c
    JOIN users u ON c.user_id = u.id
    JOIN positions p ON c.position_id = p.id
    WHERE c.status = 'approved'
    ORDER BY p.id ASC, u.full_name ASC
");
$candidates = $stmt->fetchAll();

echo json_encode([
    "success"    => true,
    "candidates" => $candidates
]);