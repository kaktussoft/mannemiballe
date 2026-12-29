<?php
include './functions.php';
$PDOcon  = ks_connect_general();
$extra = isset($_GET['Actief'])?'WHERE Actief':'';
$sql     = "SELECT SpelersNaam,Car FROM Spelers $extra ORDER BY SpelersNaam";
$records = $PDOcon->query($sql)->fetchAll();
header("Content-Type: application/json; charset=UTF-8");
echo json_encode($records);
