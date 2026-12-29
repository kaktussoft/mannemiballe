<?php
require_once "/var/www/config/kaktussoft.nl/config_Mannemiballe.php";
$maxPeriode = 7;
$maxBeurten = 20;
function ks_connect_general()
{
    $dbh = new Pdo\Mysql("mysql:host=localhost;charset=utf8mb4;dbname=" . DBNAME, DBUSER, DBPASSWORD, [Pdo\Mysql::ATTR_MULTI_STATEMENTS => false]);
    $dbh->setAttribute(PDO::ATTR_STRINGIFY_FETCHES, true);
    $dbh->setAttribute(PDO::ATTR_STATEMENT_CLASS, [MyPDOStatement::class]);
    $dbh->setAttribute(PDO::ATTR_ORACLE_NULLS, PDO::NULL_TO_STRING);
    $dbh->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    return $dbh;
}
class MyPDOStatement extends PDOStatement
{
    public function custExecute($params = null): PDOStatement | false
    {
        if (!parent::execute($params)) {
            return false;
        }
        return $this;
    }
}
function sanitizeListMysql($PDOcon, $list)
{
    $values = explode(',', $list);
    $sanitizedValues = array_map($PDOcon->quote(...), $values);
    return implode(',', $sanitizedValues);
}
