<?php
    // config/database.php

    function getDbConnection(): PDO {
        static $pdo = null;

        if ($pdo === null) {$dsn = 'sqlite:' . __DIR__ . '/../db/database.sqlite';
            
            try {
                $pdo = new PDO($dsn, null, null, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]);

                // Habilita chaves estrangeiras no SQLite
                $pdo->exec("PRAGMA foreign_keys = ON;");
            } catch (PDOException $e) {
                http_response_code(500);
                echo json_encode(['error' => 'Erro ao conectar ao banco de dados: ' . $e->getMessage()]);
                exit;
            }
        }

        return $pdo;
    }

?>