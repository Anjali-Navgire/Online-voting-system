<?php
session_start();
require_once '../middleware/cors.php';
session_destroy();
echo json_encode(["success" => true, "message" => "Logged out."]);