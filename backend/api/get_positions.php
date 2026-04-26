<?php
require_once '../middleware/cors.php';
require_once '../config/db.php';

$stmt = $pdo->query("SELECT * FROM positions ORDER BY id ASC");
$positions = $stmt->fetchAll();

echo json_encode([
    "success"   => true,
    "positions" => $positions
]);