<?php
require_once __DIR__ . '/../config.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($id <= 0) {
    json_response(["status" => "error", "message" => "Invalid id"], 400);
}

// Университет
$sqlUni = "
    SELECT * 
    FROM universities
    WHERE id = ?
";
$stmt = $conn->prepare($sqlUni);
$stmt->bind_param("i", $id);
$stmt->execute();
$resUni = $stmt->get_result();

$university = $resUni->fetch_assoc();
if (!$university) {
    json_response(["status" => "error", "message" => "University not found"], 404);
}

// Программы
$sqlProg = "
    SELECT * 
    FROM programs
    WHERE university_id = ?
    ORDER BY level, name
";
$stmt = $conn->prepare($sqlProg);
$stmt->bind_param("i", $id);
$stmt->execute();
$resProg = $stmt->get_result();

$programs = [];
while ($row = $resProg->fetch_assoc()) {
    $programs[] = $row;
}

// Прием
$sqlAdm = "
    SELECT * 
    FROM admissions
    WHERE university_id = ?
    LIMIT 1
";
$stmt = $conn->prepare($sqlAdm);
$stmt->bind_param("i", $id);
$stmt->execute();
$resAdm = $stmt->get_result();
$admission = $resAdm->fetch_assoc();

// 3D / туры
$sqlTour = "
    SELECT * 
    FROM campus_tours
    WHERE university_id = ?
";
$stmt = $conn->prepare($sqlTour);
$stmt->bind_param("i", $id);
$stmt->execute();
$resTour = $stmt->get_result();
$tours = [];
while ($row = $resTour->fetch_assoc()) {
    $tours[] = $row;
}

// Международное сотрудничество
$sqlInt = "
    SELECT *
    FROM international_partners
    WHERE university_id = ?
";
$stmt = $conn->prepare($sqlInt);
$stmt->bind_param("i", $id);
$stmt->execute();
$resInt = $stmt->get_result();
$partners = [];
while ($row = $resInt->fetch_assoc()) {
    $partners[] = $row;
}

json_response([
    "status"      => "ok",
    "university"  => $university,
    "programs"    => $programs,
    "admission"   => $admission,
    "tours"       => $tours,
    "partners"    => $partners,
]);
