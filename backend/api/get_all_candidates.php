<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$status_filter = $_GET['status'] ?? 'all';

$sql = "
    SELECT c.id, c.manifesto, c.status, c.registered_at,
           u.full_name, u.email, u.student_id, u.department,
           p.title as position_title
    FROM candidates c
    JOIN users u ON c.user_id = u.id
    JOIN positions p ON c.position_id = p.id
";

if ($status_filter !== 'all') {
    $sql .= " WHERE c.status = " . $pdo->quote($status_filter);
}

$sql .= " ORDER BY c.registered_at DESC";

$stmt = $pdo->query($sql);
$candidates = $stmt->fetchAll();

echo json_encode([
    "success" => true,
    "candidates" => $candidates
]);