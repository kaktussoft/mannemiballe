<?php
include './functions.php';
$PDOcon = ks_connect_general();
//Criteria
$where = ['TRUE'];
if (isset($_GET['periode'])) {
    $where[] = 'seq.v IN (' . sanitizeListMysql($PDOcon, $_GET['periode']) . ')';
}
$criteria = implode(' AND ', $where);
$sql    = <<<EOT
    WITH RECURSIVE seq AS (SELECT 1 AS v UNION ALL SELECT v+1 FROM seq WHERE v<{$maxPeriode})
        SELECT seq.v AS periode,A.SpelersNaam,COUNT(B.SpelersNaam) AS Aantal,GROUP_CONCAT(B.SpelersNaam ORDER BY B.SpelersNaam SEPARATOR ', ') AS TeSpelenLijst
        FROM Spelers A,Spelers B,seq
            WHERE A.ID<>B.ID AND NOT EXISTS (SELECT 1 FROM Uitslagen U WHERE (U.SpelerID1,U.SpelerID2) IN ((A.ID,B.ID),(B.ID,A.ID)) AND U.Periode=seq.v)
            AND A.Actief AND B.Actief AND ($criteria)
            GROUP BY seq.v,A.SpelersNaam
            ORDER BY seq.v,A.SpelersNaam
EOT;
$records = $PDOcon->query($sql)->fetchAll();
header("Content-Type: application/json; charset=UTF-8");
echo json_encode($records);