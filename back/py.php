<?php

require_once('./util.php');

function generateQR()
{
    $prefs = getPrefs();
    $file = $prefs->backTemp . '\\' . $_GET['path'];
    $command = implode(' ', ['python scripts\py\qrGen.py', $file, $_GET['text'], $_GET['color']]);
    $out = shell_exec($command);
    return json_decode($out);
}

function tempLabel()
{
    $prefs = getPrefs();
    $data = file_get_contents('php://input');
    $data = json_decode($data);
    $uData = $data->userData;
    if (!$uData->id) {
        return '0';
    }
    $ePath = $data->fileName;
    if ($data->func == 'temp') {
        $ePath = $prefs->backTemp . '\\' . $ePath;
    }
    $ePath = '"' . $ePath . '"';
    $uPath = $prefs->backTemp . '\\' . $uData->loc . '-usrData-' . time() . '.json';

    file_put_contents($uPath, json_encode($uData));
    $command = implode(' ', ['python scripts\py\labels.py', $data->func, $uPath, $ePath]);

    $out = shell_exec($command);
    $out = json_decode($out);

    $stat = $out->status ?? 4;
    if ($stat == 4) throw new Exception(json_encode($out));
    else if ($stat !== 0) throw new Exception($out->msg);
    return $out->data;
}

function forBatch()
{
    $data = file_get_contents('php://input');
    $data = json_decode($data);
    $uData = $data->userData;
    if (!$uData->id) {
        return '0';
    }
    $fileName =  time() . '-' . $uData->id;
    $tPath = $data->dir . "\\$fileName.png";
    $uPath = $data->dir . "\\usrData-" . time() . "-$uData->id.json";


    if (!is_dir($data->dir)) {
        mkdir($data->dir);
    }
    file_put_contents($uPath, json_encode($uData));

    $command = implode(' ', ['python scripts\py\labels.py', 'startBatch', '"' . $uPath . '"', '"' . $tPath . '"']);
    $out = shell_exec($command);
    $out = json_decode($out);
    if ($out->status !== 0) throw new Exception($out->msg);
    else {
        if (file_exists($uPath)) unlink($uPath);
    }
    return $out->data;
}


function exportBatch()
{
    if (!isset($_GET['dir'])) throw new Exception('Must provide a folder');
    if (!isset($_GET['loc'])) throw new Exception('Must provide save location');
    $dir = $_GET['dir'];
    $loc = $_GET['loc'];
    $command = ['exportBatch', '"' . $dir . '"', '"' . $loc . '"'];
    $out = runLabels($command);
    if ($out->status !== 0) throw new Exception($out->msg);
    else {
        $files = scandir($dir);
        foreach ($files as $f) {
            if ($f == '.' || $f == '..') continue;
            unlink($dir . '\\' . $f);
        }
        rmdir($dir);
    }
    return $out->data;
}

function runLabels($params)
{
    $command = implode(' ', ['python scripts\py\labels.py', ...$params]);
    $out = shell_exec($command);
    return json_decode($out);
}
