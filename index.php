<?php
    // index.php

    require_once __DIR__ . '/controllers/api.php';

    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }

    $requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $requestMethod = $_SERVER['REQUEST_METHOD'];

    $controller = new ApiController();

    match (true) {
        $requestUri === '/api/modulos' && $requestMethod === 'GET' => $controller->getModulos(),
        $requestUri === '/api/cadastro' && $requestMethod === 'POST' => $controller->cadastrar(),
        $requestUri === '/api/login' && $requestMethod === 'POST' => $controller->login(),
        $requestUri === '/api/progresso' && $requestMethod === 'POST' => $controller->salvarProgresso(),
        str_starts_with($requestUri, '/api/progresso/') && $requestMethod === 'GET' =>
            $controller->getProgressoAluno((int)basename($requestUri)),
        $requestUri === '/api/prova/status' && $requestMethod === 'GET' =>
            $controller->getStatusProva(),
        $requestUri === '/api/prova/tentativa' && $requestMethod === 'POST' =>
            $controller->registrarTentativaProva(),
        str_starts_with($requestUri, '/api/credencial/') && $requestMethod === 'GET' =>
            $controller->getCredencialAluno((int)basename($requestUri)),
        $requestUri === '/api/credencial/emitir' && $requestMethod === 'POST' =>
            $controller->emitirCredencial(),
        str_starts_with($requestUri, '/api/verificar/') && $requestMethod === 'GET' =>
            $controller->verificarCredencial(basename($requestUri)),
        default => $controller->handleNotFound(),
    };

?>