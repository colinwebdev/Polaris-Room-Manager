<?php

require_once('./util.php');

function getADUsers()
{
    $prefs = getPrefs();
    $path = $prefs->backTemp . '\\users-' . time() . '.csv';
    $script = __DIR__ . "\\scripts\\ps\\adUsers.ps1";
    $command = "powershell.exe -ExecutionPolicy Bypass -NoProfile -File $script -outPath $path";
    shell_exec($command);
    // $path = $prefs->backTemp . "\\users-1766603613.csv";
    $f = fopen($path, 'r');
    $count = 0;
    $headers = [];
    $data = [];
    $bom = fread($f, 3);
    if ($bom !== "\xef\xbb\xbf") {
        rewind($f);
    }
    while ($row = fgetcsv($f, escape: '\\')) {
        if ($count == 0) {
            $headers = $row;
        } else {
            $data[] = array_combine($headers, $row);
        }
        $count++;
    }
    // unlink($path);
    return $data;
}

function updateLoc()
{
    if (!isset($_GET['id'])) throw new Exception('Must provide the Active Directory ID');
    if (!isset($_GET['loc'])) throw new Exception('Must provide a location');
    $id = $_GET['id'];
    $loc = $_GET['loc'];
    $script = __DIR__ . "\\scripts\\ps\\updateLoc.ps1";
    $command = "powershell.exe -File $script -id $id -loc $loc";
    $out = shell_exec($command);
    return $out;
}
