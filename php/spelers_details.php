<?php
include './functions.php';
$PDOcon = ks_connect_general();
//Criteria
$where = ['TRUE'];
if (isset($_GET['periode'])) {
    $where[] = 'B.periode IN (' . sanitizeListMysql($PDOcon, $_GET['periode']) . ')';
}
$criteria = implode(' AND ', $where);
$order = isset($_GET['asc'])?'ASC':'DESC';
$sql    = <<<EOT
    SELECT B.Periode,DATE_FORMAT(B.Datum,'%d-%m-%Y') AS DatumF,B.Beurten,A.SpelersNaam AS Speler1,B.CarTeMaken1,B.Car1,
        B.Car1/B.Beurten AS Moy1,B.PartijP1,C.SpelersNaam AS Speler2,B.CarTeMaken2,B.Car2,B.Car2/B.Beurten AS Moy2,B.PartijP2
            FROM Spelers A JOIN Uitslagen B ON A.ID=B.SpelerID1 JOIN Spelers C ON B.SpelerID2=C.ID
                WHERE :SpelersNaam IN (A.SpelersNaam,C.SpelersNaam,'Allemaal') AND ($criteria)
                ORDER BY B.Datum {$order},B.Periode,Speler1,Speler2
EOT;
$PDOcon->exec("set div_precision_increment = 3");
$records = $PDOcon->prepare($sql)->custExecute(['SpelersNaam' => $_GET['SpelersNaam']])->fetchAll();
header("Content-Type: application/json; charset=UTF-8");
echo json_encode($records);