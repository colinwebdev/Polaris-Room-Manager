<?php

require_once('./util.php');

function getTemplate()
{
    if (!isset($_GET['dept']) || !isset($_GET['type'])) throw new Exception('Must provide department and room data');
    $data = runDB('SELECT * FROM templates WHERE dept = ? AND labelType = ?', 'is', [$_GET['dept'], $_GET['type']]);
    return $data[0];
}

function getHeads()
{
    $data = runDBSimple('SELECT * FROM templates WHERE isActive = 1');
    $templates = [];
    foreach ($data as $r) {
        $templates[$r['id']] = $r;
    }
    return $templates;
}



