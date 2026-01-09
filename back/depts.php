<?php

require_once('./util.php');

// $func = isset($_GET['action']) ? $_GET['action'] : null;
// $status = 1;
// $msg = 'Success';
// $data = [];
// try {
//     $data = $func ? $func() : getAll();
// } catch (Exception $e) {
//     $status = 2;
//     $msg = $e->getMessage();
// }
// print_r(json_encode(['status' => $status, 'msg' => $msg, 'data' => $data]));

function getAll()
{
    $data = runDBSimple('SELECT * FROM dept');
    $depts = [];
    foreach ($data as $d) {
        $depts[$d['id']] = $d;
    }
    return $depts;
}

function allActive()
{
    $data = runDBSimple('SELECT * FROM dept WHERE isActive = 1');
    $depts = [];
    foreach ($data as $d) {
        $depts[$d['id']] = $d;
    }
    return $depts;
}

function getById()
{
    if (!isset($_GET['id'])) {
        throw new Exception('Must include ID number');
    }

    return runDB('SELECT * FROM dept WHERE id = ?', 'i', [$_GET['id']]);
}
