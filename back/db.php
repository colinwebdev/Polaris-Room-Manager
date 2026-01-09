<?php

header('Access-Control-Allow-Origin: *');

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

function db()
{

    $server = 'localhost';
    $un = 'root';
    $pass = '';
    $dbname = 'itmanager';

    return new mysqli($server, $un, $pass, $dbname);
}

function runDB($query, $bind, $params)
{
    $db = db();
    $stmt = $db->prepare($query);
    $stmt->bind_param($bind, ...$params);
    $stmt->execute();
    $data = [];
    if (str_contains($query, 'INSERT')) {
        $data = mysqli_insert_id($db);
    } else if (str_contains($query, 'UPDATE')) {
        return 0;
    } else {
        $res = $stmt->get_result();
        $data = $res->fetch_all(MYSQLI_ASSOC);
    }

    $db->close();
    return $data;
}

function runDBSimple($query)
{
    $db = db();
    $res = $db->query($query);
    $data = $res->fetch_all(MYSQLI_ASSOC);
    $db->close();
    return $data;
}

function parseData($table, $type, $data)
{
    $fields = [];
    $params = [];

    foreach ($data as $d) {
        array_push($fields, $d['field']);
        $p = $d['value'] == 'null' || $d['value'] == '' ? null : $d['value'];
        array_push($params, $p);
    }

    $bind = fieldRef($fields, $table);
    $query = '';
    $joinFields = implode(' = ? AND ', $fields) . ' = ?';

    if ($type == 'INSERT') {
        $query = "INSERT INTO $table (";
        $query .= implode(',', $fields);
        $query .= ") VALUES (";
        $query .= implode(',', array_fill(0, count($fields), '?'));
        $query .= ")";
    } else if ($type == 'DELETE') {
        $query = "DELETE FROM $table WHERE ";
        $query .= $joinFields;
    } else if ($type == 'UPDATE') {
        $set = array_pop($fields);
        $query = "UPDATE $table SET ";
        $query .= implode(' = ?, ', $fields);
        $query .= ' = ? ';
        $query .= " WHERE $set = ?";
    } else {
        $query = "SELECT * FROM $table WHERE ";
        $query .= $joinFields;
    }

    return runDB($query, $bind, $params);
}

function fieldRef($fields, $table)
{
    $base = [
        'id' => 'i',
        'name' => 's',
        'title' => 's',
        'isActive' => 'i',
        'dateCreated' => 'i',
        'dateModified' => 'i'

    ];
    $ref =  [
        'users' => [
            'adID' => 's',
            'fName' => 's',
            'lName' => 's',
            'dept' => 'i',
            'rmType' => 'i',
            'loc' => 's',
            'locDisplay' => 's',
            'locHead' => 'i',
            'img' => 's',
            'adMan' => 'i',
            'qrText' => 's',
            'lastPrinted' => 'i',
            'template' => 'i',
            'occ' => 'i',

        ],
        'dept' => [
            'num' => 's',
            'abbr' => 's',

        ],
        'rmType' => [
            'template' => 's',
            'allowQR' => 'i'
        ],
        'rooms' => [
            'num' => 's',
            'colStart' => 'i',
            'colEnd' => 'i',
            'rowStart' => 'i',
            'rowEnd' => 'i',
            'floor' => 'i',
            'bTop' => 'i',
            'bBottom' => 'i',
            'bLeft' => 'i',
            'bRight' => 'i',
            'diag' => 's'
        ],
        'splitRooms' => [
            'colStart' => 'i',
            'colEnd' => 'i',
            'rowStart' => 'i',
            'rowEnd' => 'i',
            'floor' => 'i',
            'bTop' => 'i',
            'bBottom' => 'i',
            'bLeft' => 'i',
            'bRight' => 'i',
            'diag' => 's',
            'parent' => 's'
        ],
        'templates' => [
            'dept' => 'i',
            'labelType' => 's',
            'img' => 's',

        ]
    ];
    $ref['usertest'] = $ref['users'];

    $str = '';
    foreach ($fields as $f) {
        if (isset($base[$f])) {
            $str .= $base[$f];
        } else {
            $str .= $ref[$table][$f];
        }
    }
    return $str;
}
