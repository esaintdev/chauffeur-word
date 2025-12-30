<?php
$request = $_SERVER['REQUEST_URI'];
$path = parse_url($request, PHP_URL_PATH);

$path = ltrim($path, '/');

if ($path === 'history' || $path === 'history/') {
    if (file_exists('history/index.html')) {
        include 'history/index.html';
        exit;
    }
}

if ($path === 'templates' || $path === 'templates/') {
    if (file_exists('templates/index.html')) {
        include 'templates/index.html';
        exit;
    }
}

if (file_exists('index.html')) {
    include 'index.html';
} else {
    http_response_code(404);
    echo '404 - Page not found';
}
?>
