<?php
require_once('./db.php');
header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: Content-Type");

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


$devLoc = 'C:\\xampp_lite\\www\\polaris\\';
$prodLoc = '';
$temp = $devLoc . 'temp\\';
$imgDir = $devLoc . 'labelImages\\';

$uri = $_SERVER['REQUEST_URI'];
$uri = explode('/', $uri);
$uri = end($uri);
$uri = explode('?', $uri)[0];


if (!isset($_GET['action'])) {
    echo 'no action defined';
} else {
    $func = $_GET['action'];
    if (function_exists($func)) {
        runFunc($func);
    } else {
        print_r(json_encode(['status' => 3, 'msg' => "No such function $uri -> $func", 'data' => []]));
    }
}

function runFunc($func)
{
    $status = 0;
    $msg = 'Success';
    $data = [];
    try {
        $data = $func();
    } catch (Exception $e) {
        $status = 2;
        $msg = $e->getMessage();
    }
    print_r(json_encode(['status' => $status, 'msg' => $msg, 'data' => $data]));
}

function webToUNC($path)
{
    global $devLoc;
    $split = explode('polaris/', $path);
    $end = end($split);
    $end = str_replace('/', '\\', $end);
    return $devLoc . $end;
}

function saveImg()
{
    $data = file_get_contents('php://input');
    $data = json_decode($data);
    if (!isset($data->src)) throw new Exception('No source file provided');
    if (!isset($data->dest)) throw new Exception('No destination provided');
    if (!isset($data->loc)) throw new Exception('No location provided');
    cleanUpImgsByID($data->loc);
    $fileName = explode('\\', $data->dest);
    $copy = copy($data->src, $data->dest);
    if ($copy) {
        return end($fileName);
    } else {
        throw new Exception('Could not save file to ' . $data->dest);
    }
    return $fileName;
}

function postImg()
{
    global $temp, $imgDir;
    $img = $_FILES['img'];
    $tempImg = $img['tmp_name'];
    $loc = $_POST['saveType'] == 'temp' ? $temp : $imgDir;
    $loc .= $_POST['tempName'];
    $split = explode('-', $_POST['tempName']);
    copy($tempImg, $loc);
    return $split;
}

function delFile()
{
    if (!isset($_GET['file'])) throw new Exception('No file provided');
    $file = $_GET['file'];
    if (file_exists($file)) {
        return unlink($file);
    } else {
        return 'File does not exist';
    }
}

function getAllActive()
{
    if (!isset($_GET['table'])) throw new Exception('No table provided');
    $table = $_GET['table'];
    $data = runDBSimple('SELECT * FROM ' . $table . ' WHERE isActive = 1');
    $records = [];
    foreach ($data as $d) {
        $records[$d['id']] = $d;
    }
    return $records;
}

function getPrefs()
{
    $file = 'prefs.json';
    $data = json_decode(file_get_contents($file));
    return $data;
}

function cleanUpTemp()
{
    $path = __DIR__ . '\\temp';
    $files = scandir($path);
    $timeGap = time() - 3600;
    foreach ($files as $f) {
        if ($f == '.' || $f == '..') continue;
        $fPath = $path . '\\' . $f;
        $mTime = filemtime($fPath);
        if ($mTime < $timeGap) {
            unlink($fPath);
        }
    }
}

function cleanUpTempByID()
{
    if (!isset($_GET['id'])) throw new Exception('No table provided');
    $id = $_GET['id'] . "";
    $path = __DIR__ . '\\temp';
    $files = scandir($path);
    $del = [];
    foreach ($files as $f) {
        $fPath = $path . '\\' . $f;

        if (!is_dir($fPath)) {
            $fSplit = explode('-', $f);
            if (in_array($id, $fSplit) || str_starts_with($f, $id)) {
                array_push($del, $fPath);
                unlink($fPath);
            }
        }
    }
    return 0;
}

function cleanUpImgsByID($id)
{
    $id = $id . "";
    $path = __DIR__ . '\\labelimages';
    $files = scandir($path);
    foreach ($files as $f) {
        $fPath = $path . '\\' . $f;
        if (!is_dir($fPath)) {
            $fSplit = explode('-', $f);
            if (in_array($id, $fSplit) || str_starts_with($f, $id)) {
                unlink($fPath);
            };
        }
    }
    return 0;
}
