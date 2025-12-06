<?php
// Общие заголовки для JSON-API
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Preflight для JS fetch()
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ⚠️ Если в MAMP другой пароль/логин — поправь
$host = "localhost";
$user = "root";      // по умолчанию MAMP
$pass = "root";      // по умолчанию MAMP
$db   = "eduhub_rk";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "DB connection failed: " . $conn->connect_error
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

mysqli_set_charset($conn, "utf8mb4");

function json_response($data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit();
}
