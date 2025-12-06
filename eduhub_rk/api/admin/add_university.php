<?php
require_once __DIR__ . '/../config.php';

// простая защита: ожидаем секретный ключ (в демо можно убрать или упростить)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(["status" => "error", "message" => "Method not allowed"], 405);
}

$name  = $_POST['name'] ?? '';
$city  = $_POST['city'] ?? '';
$tuition = $_POST['avg_tuition'] ?? null;

if ($name === '' || $city === '') {
    json_response(["status" => "error", "message" => "Name and city are required"], 400);
}

$short_name  = $_POST['short_name'] ?? null;
$slug        = $_POST['slug'] ?? null;
$has_dorm    = isset($_POST['has_dormitory']) ? 1 : 0;
$avg_score   = $_POST['avg_passing_score'] ?? null;
$intl        = isset($_POST['has_international_programs']) ? 1 : 0;
$website     = $_POST['website'] ?? null;

$sql = "
    INSERT INTO universities
    (name, short_name, slug, city, avg_tuition, has_dormitory, avg_passing_score, has_international_programs, website)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
";
$stmt = $conn->prepare($sql);
$stmt->bind_param(
    "ssssiiiss",
    $name,
    $short_name,
    $slug,
    $city,
    $tuition,
    $has_dorm,
    $avg_score,
    $intl,
    $website
);

if ($stmt->execute()) {
    json_response(["status" => "ok", "message" => "University added"]);
} else {
    json_response(["status" => "error", "message" => "Insert failed"], 500);
}
