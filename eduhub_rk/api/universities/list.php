<?php
require_once __DIR__ . '/../config.php';

$sql = "
    SELECT 
        id, name, short_name, city, logo_url, hero_image_url,
        avg_tuition, has_dormitory, avg_passing_score, has_international_programs
    FROM universities
    ORDER BY name ASC
";

$res = $conn->query($sql);

$items = [];
while ($row = $res->fetch_assoc()) {
    $row['has_dormitory'] = (int)$row['has_dormitory'];
    $row['has_international_programs'] = (int)$row['has_international_programs'];
    $items[] = $row;
}

json_response($items);
