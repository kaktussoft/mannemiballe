<?php
include './functions.php';
$passw_hash = '$2y$10$ZkBfl6S63/dxUeoC0abbY.rT2/Sea65bgdXz8W7GGLUxNZSXgs8RS';
header("Content-Type: application/json; charset=UTF-8");
// Check of wachtwoord juist is.
if (! password_verify($_POST["wachtwoord"], $passw_hash)) {
    die(json_encode(['error' => "Onjuist wachtwoord!"]));
}
// Wachtwoord is juist.
// Check bijna alle doorgegeven gegevens of ze een integer zijn en converteer ze ernaar.
$Car     = [];
$Car[1]  = filter_var($_POST["Car1"] ?? "", FILTER_VALIDATE_INT);
$Car[2]  = filter_var($_POST["Car2"] ?? "", FILTER_VALIDATE_INT);
$Per     = filter_var($_POST["Per"] ?? "", FILTER_VALIDATE_INT);
$Beurten = $maxBeurten;
if ($Car[1] === false || $Car[2] === false || $Per === false) {
    die(json_encode(['error' => "Car1, Car2, Per is geen geheel getal!"]));
}
if ($Car[1] < 0 || $Car[2] < 0) {
    die(json_encode(['error' => "Caramboles mag niet negatief zijn!"]));
}
if ($Per < 1) {
    die(json_encode(['error' => "Periode moet 1 of hoger zijn!"]));
}
if (! isset($_POST['spelerN1']) || ! isset($_POST['spelerN2'])) {
    die(json_encode(['error' => "Voer 2 spelers in!"]));
}
if ($_POST['spelerN1'] === $_POST['spelerN2']) {
    die(json_encode(['error' => "Speler kan niet tegen zichzelf spelen!"]));
}
$datum = DateTime::createFromFormat("d-m-Y", $_POST["Datum"] ?? "");
if (! $datum || DateTime::getLastErrors()) {
    die(json_encode(['error' => "Ongeldige datum!"]));
}
$now = new DateTime();
if ($datum > $now) {
    die(json_encode(['error' => "Datum kan niet in de toekomst zijn!"]));
}
$datum = $datum->format("Y/m/d");
if ($Per > $maxPeriode) {
    die(json_encode(['error' => "Er zijn maar {$maxPeriode} periodes!"]));
}
// Verbind met database.
$PDOcon = ks_connect_general();
$sql = <<<EOT
   SELECT Periode FROM Uitslagen WHERE
   SpelerID1 IN (SELECT ID FROM Spelers WHERE SpelersNaam IN (:spelerN1,:spelerN2))
   AND SpelerID2 IN (SELECT ID FROM Spelers WHERE SpelersNaam IN (:spelerN1,:spelerN2))
   AND Periode=:Per
   LIMIT 1
EOT;
if ($PDOcon->prepare($sql)->custExecute(['spelerN1' => $_POST['spelerN1'], 'spelerN2' => $_POST['spelerN2'], 'Per' => $Per])->fetch()) {
    die(json_encode(['error' => "Partij is al gespeeld!"]));
}
// Check aantal dingen voor thuis- en uitspeler.
for ($key = 1; $key <= 2; $key++) {
    // Zit de speler wel op de club?
    if (! ($CarTeMaken[$key] = intval($PDOcon->prepare("SELECT Car FROM Spelers WHERE SpelersNaam=:SpelerN AND Actief LIMIT 1")->custExecute([":SpelerN" => $_POST["spelerN{$key}"]])->fetchColumn(0)))) {
        die(json_encode(['error' => "Speler{$key} heeft geen te maken caramboles!"]));
    }
}
// Alles is goed. Nu arecord toevoegen aan tabel Uitslagen.
$sql = <<<EOT
   INSERT INTO Uitslagen(Periode,Datum,Beurten,SpelerID1,Car1,CarTeMaken1,SpelerID2,Car2,CarTeMaken2)
   SELECT :Per,'{$datum}',{$Beurten},S1.ID,:Car1,S1.Car,S2.ID,:Car2,S2.Car
   FROM Spelers S1,Spelers S2
   WHERE S1.SpelersNaam=:spelerN1 AND S2.SpelersNaam=:spelerN2
EOT;
$PDOcon->prepare($sql)->custExecute(['spelerN1' => $_POST['spelerN1'], 'Car1' => $_POST['Car1'], 'spelerN2' => $_POST['spelerN2'], 'Car2' => $_POST['Car2'], 'Per' => $Per]);
echo json_encode(['message' => "Partij succesvol ingevoerd."]);