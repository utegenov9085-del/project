<?php
require_once __DIR__ . '/config.php';

$res = $conn->query("SHOW TABLES");
$tables = [];

while ($row = $res->fetch_row()) {
    $tables[] = $row[0];
}

json_response([
    "status"  => "ok",
    "message" => "DB connected",
    "tables"  => $tables,
]);
