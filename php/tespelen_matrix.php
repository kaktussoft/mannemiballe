<?php
include './functions.php';
$PDOcon = ks_connect_general();
//Criteria
$where = ['TRUE'];
if (isset($_GET['periode'])) {
    $where[] = 'SS.v IN (' . sanitizeListMysql($PDOcon, $_GET['periode']) . ')';
}
$criteria = implode(' AND ', $where);
$sql    = <<<EOT
    WITH RECURSIVE seq AS (SELECT 1 AS v UNION ALL SELECT v+1 FROM seq WHERE v<{$maxPeriode})
        SELECT SS.v AS periode,SS.S1naam,SS.Actief,SUM(IF(U.SpelerID1 IS NULL,1,0))-1 AS Number,
            GROUP_CONCAT(IFNULL(IF(SS.S1ID=SS.S2ID,'X',IF(SS.S1ID=U.SpelerID1,U.PartijP1,U.PartijP2)),'-') ORDER BY SS.S2naam SEPARATOR '|') AS results
        FROM (SELECT seq.v,S1.ID AS S1ID, S1.Spelersnaam AS S1naam,S1.Actief,S2.ID AS S2ID, S2.Spelersnaam AS S2naam FROM Spelers S1,Spelers S2,seq) SS
        LEFT JOIN Uitslagen U ON (U.SpelerID1,U.SpelerID2) IN ((SS.S1ID,SS.S2ID),(SS.S2ID,SS.S1ID)) AND U.Periode=SS.v
        WHERE ($criteria)
        GROUP BY SS.v,SS.S1naam
        ORDER BY SS.v,SS.S1naam
EOT;
$records = $PDOcon->query($sql)->fetchAll();
header("Content-Type: application/json; charset=UTF-8");
echo json_encode($records);