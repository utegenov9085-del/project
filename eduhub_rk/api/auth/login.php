<?php
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(["status" => "error", "message" => "Method not allowed"], 405);
}

$email    = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    json_response(["status" => "error", "message" => "Заполните email и пароль"], 400);
}

$password_hash = hash('sha256', $password);

$stmt = $conn->prepare("SELECT id, full_name, role FROM users WHERE email = ? AND password_hash = ?");
$stmt->bind_param("ss", $email, $password_hash);
$stmt->execute();
$result = $stmt->get_result();

if ($user = $result->fetch_assoc()) {
    json_response([
        "status" => "success",
        "message" => "Успешный вход",
        "user" => [
            "id"        => (int)$user['id'],
            "full_name" => $user['full_name'],
            "role"      => $user['role'],   // 'user' или 'admin'
        ]
    ]);
} else {
    json_response(["status" => "error", "message" => "Неверный email или пароль"], 401);
}
