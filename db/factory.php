<?php
    // db/factory.php

    require_once __DIR__ . '/../config/database.php';

    function dbFetchAll(string $query, array $params = []): array {
        $stmt = getDbConnection()->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    function dbFetchOne(string $query, array $params = []): array|false {
        $stmt = getDbConnection()->prepare($query);
        $stmt->execute($params);
        return $stmt->fetch();
    }

    function dbExecute(string $query, array $params = []): string|int {
        $db = getDbConnection();
        $stmt = $db->prepare($query);
        $stmt->execute($params);

        $lastId = $db->lastInsertId();
        return ($lastId !== "0" && $lastId !== false) ? $lastId : $stmt->rowCount();
    }

    function jsonResponse(mixed $data, int $statusCode = 200): void {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }

?>