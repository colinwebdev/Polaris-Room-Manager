<?php
header("Access-Control-Allow-Origin: *");
header('Access-Control-Allow-Methods: GET, POST');
header('Content-Type: application/json');
header('Access-Control-Allow-Headers: Content-Type');


ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

$file = 'prefs.json';
$data = json_decode(file_get_contents($file));
echo (json_encode($data));


// <?php

// header("Access-Control-Allow-Origin: *");
// header('Access-Control-Allow-Methods: GET, POST');
// header('Content-Type: application/json');
// header('Access-Control-Allow-Headers: Content-Type');
// ini_set('display_errors', 1);

// if (!isset($_GET['url']) || !isset($_GET['key'])) {
//     $msg = [
//         'code' => 'ERROR',
//         'msg' => 'Invalid parameter, please try again'
//     ];
//     print(json_encode($msg));
//     return;
// }

// $url = $_GET['url'];
// $key = $_GET['key'];

// $ch = curl_init();
// curl_setopt($ch, CURLOPT_URL, $url);
// curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
// curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
// curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, FALSE);
// curl_setopt($ch, CURLOPT_HTTPHEADER, [
//     'Authorization: Bearer ' . $key
// ]);
// $res = curl_exec($ch);
// if (curl_error($ch)) {
//     print_r(curl_error($ch));
// }
// print_r($res);
