<?php
// controllers/api.php

require_once __DIR__ . '/../db/factory.php';

class ApiController {

    // --- LISTAR MÓDULOS ---
    public function getModulos(): void {
        $modulos = dbFetchAll("SELECT * FROM modulos ORDER BY ordem ASC");
        
        foreach ($modulos as &$m) {
            $m['conteudo'] = json_decode($m['conteudo_json'], true);
            $m['checkpoint'] = json_decode($m['checkpoint_json'], true);
            unset($m['conteudo_json'], $m['checkpoint_json']);
        }

        jsonResponse(['success' => true, 'data' => $modulos]);
    }

    // --- CADASTRO DE USUÁRIO ---
    public function cadastrar(): void {
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $nome = trim($data['nomeCompleto'] ?? '');
        $email = trim($data['email'] ?? '');
        $cpfHash = trim($data['cpfHash'] ?? '');
        $cpfMascarado = trim($data['cpfMascarado'] ?? '');
        $senhaHash = trim($data['senhaHash'] ?? '');
        $dataNasc = $data['dataNascimento'] ?? '';
        $estado = $data['estado'] ?? '';
        $municipio = trim($data['municipio'] ?? '');
        $tipoVeiculo = $data['tipoVeiculo'] ?? '';
        $isMenor = !empty($data['isMenor']) ? 1 : 0;

        if (!$nome || !$email || !$cpfHash || !$senhaHash) {
            jsonResponse(['success' => false, 'message' => 'Campos obrigatórios ausentes.'], 400);
        }

        $existente = dbFetchOne("SELECT id FROM usuarios WHERE email = :email OR cpf_hash = :cpf", [
            ':email' => $email,
            ':cpf' => $cpfHash
        ]);

        if ($existente) {
            jsonResponse(['success' => false, 'message' => 'E-mail ou CPF já cadastrados.'], 409);
        }

        $usuarioId = dbExecute("
            INSERT INTO usuarios (nome_completo, cpf_hash, cpf_mascarado, data_nascimento, email, telefone, senha_hash, estado, municipio, tipo_veiculo, is_menor)
            VALUES (:nome, :cpfHash, :cpfMasc, :nasc, :email, :tel, :senha, :estado, :municipio, :veiculo, :isMenor)
        ", [
            ':nome' => $nome,
            ':cpfHash' => $cpfHash,
            ':cpfMasc' => $cpfMascarado,
            ':nasc' => $dataNasc,
            ':email' => $email,
            ':tel' => $data['telefone'] ?? null,
            ':senha' => $senhaHash,
            ':estado' => $estado,
            ':municipio' => $municipio,
            ':veiculo' => $tipoVeiculo,
            ':isMenor' => $isMenor
        ]);

        if ($isMenor && !empty($data['responsavel'])) {
            $resp = $data['responsavel'];
            dbExecute("
                INSERT INTO responsaveis (usuario_id, nome_completo, email, telefone)
                VALUES (:uId, :nome, :email, :tel)
            ", [
                ':uId' => $usuarioId,
                ':nome' => trim($resp['nomeCompleto'] ?? ''),
                ':email' => trim($resp['email'] ?? ''),
                ':tel' => trim($resp['telefone'] ?? null)
            ]);
        }

        jsonResponse([
            'success' => true,
            'message' => 'Conta criada com sucesso!',
            'usuario_id' => (int)$usuarioId
        ], 201);
    }

    // --- LOGIN ---
    public function login(): void {
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $email = trim($data['email'] ?? '');
        $senhaHash = trim($data['senhaHash'] ?? '');

        $usuario = dbFetchOne("SELECT * FROM usuarios WHERE email = :email AND senha_hash = :senha", [
            ':email' => $email,
            ':senha' => $senhaHash
        ]);

        if (!$usuario) {
            jsonResponse(['success' => false, 'message' => 'Credenciais inválidas.'], 401);
        }

        unset($usuario['senha_hash']);
        jsonResponse(['success' => true, 'usuario' => $usuario]);
    }

    // --- CONSULTAR PROGRESSO DO ALUNO ---
    public function getProgressoAluno(int $usuarioId): void {
        $progresso = dbFetchAll("
            SELECT modulo_id, segundos_validados, concluido 
            FROM progresso 
            WHERE usuario_id = :uId
        ", [':uId' => $usuarioId]);

        jsonResponse(['success' => true, 'data' => $progresso]);
    }

    // --- SALVAR/ATUALIZAR PROGRESSO ---
    public function salvarProgresso(): void {
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $usuarioId = (int)($data['usuario_id'] ?? $data['id'] ?? 0);
        $moduloId = trim($data['modulo_id'] ?? '');
        $segundos = (int)($data['segundos'] ?? 0);
        $concluido = !empty($data['concluido']) ? 1 : 0;

        if (!$usuarioId || !$moduloId) {
            jsonResponse(['success' => false, 'message' => 'Dados inválidos.'], 400);
        }

        dbExecute("
            INSERT INTO progresso (usuario_id, modulo_id, segundos_validados, concluido)
            VALUES (:uId, :mId, :seg, :conc)
            ON CONFLICT(usuario_id, modulo_id) DO UPDATE SET
                segundos_validados = MAX(segundos_validados, excluded.segundos_validados),
                concluido = CASE WHEN excluded.concluido = 1 THEN 1 ELSE concluido END
        ", [
            ':uId' => $usuarioId,
            ':mId' => $moduloId,
            ':seg' => $segundos,
            ':conc' => $concluido
        ]);

        jsonResponse(['success' => true]);
    }

    // --- EMISSÃO DE CREDENCIAL ---
    // --- EMISSÃO DE CREDENCIAL ---
    // --- EMISSÃO E PERSISTÊNCIA DE CREDENCIAL (1 para 1) ---
    // --- EMISSÃO E PERSISTÊNCIA DE CREDENCIAL (1 para 1) ---
    public function emitirCredencial(): void {
        try {
            $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
            $usuarioId = (int)($data['usuario_id'] ?? $data['id'] ?? 0);

            if (!$usuarioId) {
                jsonResponse(['success' => false, 'message' => 'Usuário não informado.'], 400);
            }

            $usuario = dbFetchOne("SELECT * FROM usuarios WHERE id = :id", [':id' => $usuarioId]);
            if (!$usuario) {
                jsonResponse(['success' => false, 'message' => 'Usuário não encontrado.'], 404);
            }

            // TRAVA: Se a credencial já existir no SQLite, impede nova emissão e retorna a atual
            $credencialExistente = dbFetchOne("SELECT * FROM credenciais WHERE usuario_id = :uId", [':uId' => $usuarioId]);

            if ($credencialExistente) {
                jsonResponse([
                    'success' => true,
                    'message' => 'Prova já realizada. Credencial recuperada.',
                    'credencial' => [
                        'identificador' => $credencialExistente['identificador'],
                        'tipoVeiculo' => $credencialExistente['tipo_veiculo'],
                        'qrCodeUrl' => $credencialExistente['qr_code_url'],
                        'emitidaEm' => $credencialExistente['emitida_em'],
                        'validadeAte' => $credencialExistente['validade_ate'],
                        'status' => $credencialExistente['status']
                    ]
                ], 200);
                return;
            }

            // Se ainda não realizou, gera novo identificador
            $bytes = function_exists('random_bytes') ? random_bytes(4) : openssl_random_pseudo_bytes(4);
            $identificador = 'RS-' . strtoupper(bin2hex($bytes));
            $emitidaEm = date('Y-m-d H:i:s');
            $validadeAte = date('Y-m-d H:i:s', strtotime('+1 year'));
            $tipoVeiculo = $usuario['tipo_veiculo'] ?? 'bicicleta_eletrica';

            $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8080';
            $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https" : "http";
            $qrCodePayload = $protocol . "://" . $host . "/api/verificar/" . $identificador;

            dbExecute("
                INSERT INTO credenciais (usuario_id, identificador, tipo_veiculo, qr_code_url, emitida_em, validade_ate, status)
                VALUES (:uId, :ident, :veiculo, :qr, :emitida, :validade, 'valida')
            ", [
                ':uId' => $usuarioId,
                ':ident' => $identificador,
                ':veiculo' => $tipoVeiculo,
                ':qr' => $qrCodePayload,
                ':emitida' => $emitidaEm,
                ':validade' => $validadeAte
            ]);

            jsonResponse([
                'success' => true,
                'message' => 'Credencial emitida com sucesso!',
                'credencial' => [
                    'identificador' => $identificador,
                    'tipoVeiculo' => $tipoVeiculo,
                    'qrCodeUrl' => $qrCodePayload,
                    'emitidaEm' => $emitidaEm,
                    'validadeAte' => $validadeAte,
                    'status' => 'valida'
                ]
            ], 201);

        } catch (\Throwable $e) {
            jsonResponse([
                'success' => false,
                'message' => 'Erro interno ao salvar no banco de dados: ' . $e->getMessage()
            ], 500);
        }
    }

    // --- VERIFICAÇÃO PÚBLICA ---
    public function verificarCredencial(string $identificador): void {
        $credencial = dbFetchOne("
            SELECT c.identificador, c.tipo_veiculo, c.qr_code_url, c.emitida_em, c.validade_ate, c.status, u.nome_completo, u.cpf_mascarado
            FROM credenciais c
            JOIN usuarios u ON u.id = c.usuario_id
            WHERE UPPER(c.identificador) = :ident
        ", [':ident' => strtoupper(trim($identificador))]);

        if (!$credencial) {
            jsonResponse(['encontrada' => false], 404);
        }

        $agora = date('Y-m-d H:i:s');
        if ($credencial['status'] === 'valida' && $agora > $credencial['validade_ate']) {
            $credencial['status'] = 'expirada';
        }

        jsonResponse([
            'encontrada' => true,
            'status' => $credencial['status'],
            'credencial' => [
                'identificador' => $credencial['identificador'],
                'nome' => $credencial['nome_completo'],
                'cpfMascarado' => $credencial['cpf_mascarado'],
                'tipoVeiculo' => $credencial['tipo_veiculo'],
                'qrCodeUrl' => $credencial['qr_code_url'],
                'emitidaEm' => $credencial['emitida_em'],
                'validadeAte' => $credencial['validade_ate']
            ]
        ]);
    }

    public function handleNotFound(): void {
        jsonResponse(['success' => false, 'message' => 'Rota não encontrada.'], 404);
    }
}