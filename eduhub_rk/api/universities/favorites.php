<?php
require_once __DIR__ . '/../config.php';

// Ожидаем JSON: { "ids": [1, 2, 3] }
$input = json_decode(file_get_contents('php://input'), true);
$ids   = $input['ids'] ?? [];

if (!is_array($ids) || empty($ids)) {
    json_response([
        "status" => "ok",
        "items"  => [],
    ]);
}

$ids = array_values(array_filter(array_map('intval', $ids), fn($v) => $v > 0));
if (empty($ids)) {
    json_response([
        "status" => "ok",
        "items"  => [],
    ]);
}

$placeholders = implode(',', array_fill(0, count($ids), '?'));
$types = str_repeat('i', count($ids));

$sql = "
    SELECT 
        id,
        name,
        city,
        avg_tuition,
        has_dormitory,
        has_international_programs,
        avg_passing_score
    FROM universities
    WHERE id IN ($placeholders)
";

$stmt = $conn->prepare($sql);
$stmt->bind_param($types, ...$ids);
$stmt->execute();
$result = $stmt->get_result();

$items = [];
while ($row = $result->fetch_assoc()) {
    $row['has_dormitory'] = (int)$row['has_dormitory'];
    $row['has_international_programs'] = (int)$row['has_international_programs'];
    $items[] = $row;
}

json_response([
    "status" => "ok",
    "items"  => $items,
]);
