<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$stmt = $pdo->query("
    SELECT
        c.id,
        u.full_name,
        u.student_id,
        u.department,
        p.id   AS position_id,
        p.title AS position_title,
        COUNT(v.id) AS vote_count
    FROM candidates c
    JOIN users u     ON c.user_id     = u.id
    JOIN positions p ON c.position_id = p.id
    LEFT JOIN votes v ON v.candidate_id = c.id
    WHERE c.status = 'approved'
    GROUP BY c.id, u.full_name, u.student_id, u.department, p.id, p.title
    ORDER BY p.id ASC, vote_count DESC
");

$results = $stmt->fetchAll();

echo json_encode([
    "success" => true,
    "results" => $results
]);