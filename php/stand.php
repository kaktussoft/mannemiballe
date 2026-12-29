<?php
include './functions.php';
$PDOcon = ks_connect_general();
$sql = <<<EOT
    SELECT O.Periode,RANK() OVER(PARTITION BY Periode ORDER BY O.sumPartijP DESC,O.sumCar/O.sumCarTeMaken DESC) AS Pl,S.Actief,S.SpelersNaam,S.Moyenne,S.Car,
        O.sumCar/O.sumBeurten AS GespMoy, Caramboles(O.sumCar/O.sumBeurten) AS newCar,O.sumCar,O.sumBeurten,
        O.maxMoy,O.minMoy,O.W,O.R,O.V,O.AantalPar,O.sumPartijP,O.sumCar/O.sumCarTeMaken*100 as Perc
    FROM (SELECT Periode,SpelerID,SUM(Car) AS sumCar,SUM(Beurten) sumBeurten,SUM(CarTeMaken) AS sumCarTeMaken,
        MAX(Car/Beurten) AS maxMoy,MIN(Car/Beurten) AS minMoy,SUM(WRV=1) AS W,SUM(WRV=0) AS R,SUM(WRV=-1) AS V,
        COUNT(*) AS AantalPar,SUM(PartijP) AS sumPartijP
            FROM SpelersOverzicht GROUP BY Periode,SpelerID) O
    RIGHT JOIN Spelers S ON O.SpelerID=S.ID
        ORDER BY O.Periode,Pl,S.SpelersNaam
EOT;
$PDOcon->exec("set div_precision_increment = 3");
$records = $PDOcon->query($sql)->fetchAll();
header("Content-Type: application/json; charset=UTF-8");
echo json_encode($records);