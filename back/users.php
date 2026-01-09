<?php
require_once('./util.php');

function usrTable()
{
    $prefs = getPrefs();
    return $prefs->userTable;
}

function getAll()
{
    $usrTable = usrTable();
    $getUsers = runDBSimple("SELECT * FROM $usrTable");
    return $getUsers;
}

function allByActivity()
{
    $usrTable = usrTable();
    $act = isset($_GET['act']) ? $_GET['act'] : 1;
    $getUsers = runDB("SELECT * FROM $usrTable WHERE isActive = ?", 'i', [$act]);
    return $getUsers;
}

function activeCount()
{
    $usrTable = usrTable();
    $act = isset($_GET['act']) ? $_GET['act'] : 1;
    return runDB("SELECT COUNT(id) FROM $usrTable WHERE isActive = ?", 'i', [$act]);
}

function newUser()
{
    $usrTable = usrTable();
    $data = file_get_contents('php://input');
    $data = json_decode($data, true);
    $id = parseData($usrTable, 'INSERT', $data);
    cleanUpTemp();
    return runDB("SELECT * FROM $usrTable WHERE id = ? FETCH FIRST 1 ROW ONLY", 'i', [$id]);
}

function saveUser()
{
    $usrTable = usrTable();
    $data = file_get_contents('php://input');
    $data = json_decode($data, true);
    // cleanUpTemp();
    return parseData($usrTable, 'UPDATE', $data);
}

function saveFromAD()
{
    $usrTable = usrTable();
    $usr = file_get_contents('php://input');
    $usr = json_decode($usr, true);
    $id = parseData($usrTable, 'INSERT', $usr);
    return $id;
}

function updateFromAD()
{
    $usrTable = usrTable();
    $usr = file_get_contents('php://input');
    $usr = json_decode($usr, true);
    $id = parseData($usrTable, 'UPDATE', $usr);
    return $id;
}

function findUserID()
{
    $usrTable = usrTable();
    if (!isset($_GET['fields']) || !isset($_GET['params'])) {
        throw new Exception('Must include fields and paramters');
    }
    $fields = explode(',', $_GET['fields']);
    $params = explode(',', $_GET['params']);
    if (count($fields) != count($params)) {
        throw new Exception('Unmatched number of fields and parameters');
    }
    $data = [];
    for ($i = 0; $i < count($fields); $i++) {
        array_push($data, ['field' => $fields[$i], 'value' => $params[$i]]);
    }
    return parseData($usrTable, 'SELECT', $data);
}

function getUser()
{
    $usrTable = usrTable();
    if (!isset($_GET['id'])) {
        throw new Exception('Must include id');
    }

    $fetchUser = runDB("SELECT * FROM $usrTable WHERE id = ? FETCH FIRST 1 ROW ONLY", 'i', [$_GET['id']]);
    $user = count($fetchUser) > 0 ? $fetchUser[0] : null;
    if (!$user) throw new Exception('User with id ' . $_GET['id'] . ' not found');
    // $dept = runDB('SELECT * FROM dept WHERE id = ?', 'i', [$user['dept']]);
    // $user['dept'] = $dept[0];
    // $rmType = [];
    // if ($user['rmType']) {
    //     $rm = runDB('SELECT * FROM rmtype WHERE id = ?', 'i', [$user['rmType']]);
    //     $rmType = $rm[0];
    // }
    // $user['rmType'] = $rmType;
    return $user;
}

function fix()
{
    $usrTable = usrTable();
    $params = [
        $_GET['rmType'],
        $_GET['template'],
        $_GET['id']
    ];
    $sql = "UPDATE $usrTable SET rmType = ?, template = ? WHERE id = ?";
    return runDB($sql, 'iii', $params);
}

function fixAgain()
{
    $usrTable = usrTable();
    $params = [
        $_GET['template'],
        $_GET['id']
    ];
    $sql = "UPDATE $usrTable SET template = ? WHERE id = ?";
    // echo $sql;
    print_r($params);
    return runDB($sql, 'ii', $params);
}


function cleanImgs()
{
    $getUsers = runDBSimple("SELECT * FROM usertest WHERE img IS NOT NULL");
    $imgs = [];
    foreach ($getUsers as $u) {
        array_push($imgs, $u['img']);
    }

    $path = __DIR__ . '\\labelimages';
    $unused = $path . '\\unused';
    $files = scandir($path);
    foreach ($files as $f) {
        if ($f == '.' || $f == '..' || $f == 'unused') continue;
        if (!in_array($f, $imgs)) {
            rename("$path\\$f", "$unused\\$f");
        }
    }
}
