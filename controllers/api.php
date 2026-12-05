<?php
// controllers/api.php

require_once __DIR__ . '/../db/factory.php';

class ApiController {

    private function ensureProvaTable(): void {
        dbExecute("
            CREATE TABLE IF NOT EXISTS tentativas_prova (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER NOT NULL,
                aprovado INTEGER NOT NULL DEFAULT 0,
                acertos INTEGER NOT NULL DEFAULT 0,
                total_questoes INTEGER NOT NULL DEFAULT 0,
                nota_pct INTEGER NOT NULL DEFAULT 0,
                questoes_json TEXT,
                respostas_json TEXT,
                criado_em TEXT NOT NULL
            )
        ");

        $cols = dbFetchAll("PRAGMA table_info(tentativas_prova)");
        $existing = array_map(static fn($c) => (string)($c['name'] ?? ''), $cols);

        $expectedColumns = [
            'aprovado' => 'INTEGER NOT NULL DEFAULT 0',
            'acertos' => 'INTEGER NOT NULL DEFAULT 0',
            'total_questoes' => 'INTEGER NOT NULL DEFAULT 0',
            'nota_pct' => 'INTEGER NOT NULL DEFAULT 0',
            'questoes_json' => 'TEXT',
            'respostas_json' => 'TEXT',
            'criado_em' => 'TEXT',
        ];

        foreach ($expectedColumns as $colName => $definition) {
            if (!in_array($colName, $existing, true)) {
                dbExecute("ALTER TABLE tentativas_prova ADD COLUMN {$colName} {$definition}");
            }
        }
    }

    private function usuarioConcluiuCurso(int $usuarioId): bool {
        $totalModulosRow = dbFetchOne("SELECT COUNT(*) AS total FROM modulos");
        $totalModulos = (int)($totalModulosRow['total'] ?? 0);

        $progressoRows = dbFetchAll("
            SELECT p.modulo_id, p.segundos_validados, p.concluido, m.duracao_segundos
            FROM progresso p
            LEFT JOIN modulos m ON CAST(m.id AS TEXT) = CAST(p.modulo_id AS TEXT)
            WHERE p.usuario_id = :uId
        ", [':uId' => $usuarioId]);

        $concluidos = 0;
        $segundosValidados = 0;
        $cargaMinima = 0;

        $todosModulos = dbFetchAll("SELECT id, duracao_segundos FROM modulos");
        foreach ($todosModulos as $mod) {
            $cargaMinima += (int)($mod['duracao_segundos'] ?? 0);
        }

        foreach ($progressoRows as $row) {
            $segundosValidados += (int)($row['segundos_validados'] ?? 0);
            if ((int)($row['concluido'] ?? 0) === 1) {
                $concluidos++;
            }
        }

        if ($totalModulos <= 0) {
            return false;
        }

        return $concluidos >= $totalModulos && $segundosValidados >= $cargaMinima;
    }

    public function getModulos(): void {
        $modulos = dbFetchAll("SELECT * FROM modulos ORDER BY ordem ASC");

        foreach ($modulos as &$m) {
            $conteudo = json_decode($m['conteudo_json'] ?? '{}', true);
            if (!is_array($conteudo)) {
                $conteudo = [];
            }

            if (!empty($conteudo['videos']) && is_array($conteudo['videos'])) {
                foreach ($conteudo['videos'] as &$video) {
                    if (!is_array($video)) {
                        continue;
                    }

                    $ytId = trim((string)($video['youtube_id'] ?? $video['video_id'] ?? ''));
                    $video['youtube_id'] = $ytId;
                    $video['embed_url'] = $this->buildYoutubeEmbedUrl($ytId);
                }
                unset($video);
            }

            $m['conteudo'] = $conteudo;
            $m['checkpoint'] = json_decode($m['checkpoint_json'] ?? '{}', true) ?: [];
            unset($m['conteudo_json'], $m['checkpoint_json']);
        }
        unset($m);

        jsonResponse(['success' => true, 'data' => $modulos]);
    }

    private function buildYoutubeEmbedUrl(string $videoId): ?string {
        if ($videoId === '' || !preg_match('/^[A-Za-z0-9_-]{6,20}$/', $videoId)) {
            return null;
        }

        return 'https://www.youtube.com/embed/' . rawurlencode($videoId);
    }

    private function buildVerificationUrl(string $identificador): string {
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8080';
        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        return $protocol . '://' . $host . '/?verificar=' . rawurlencode($identificador);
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

    // --- CONSULTAR STATUS DA PROVA ---
    public function getStatusProva(): void {
        $this->ensureProvaTable();
        $usuarioId = (int)($_GET['usuario_id'] ?? 0);

        if (!$usuarioId) {
            jsonResponse(['success' => false, 'message' => 'Usuário não informado.'], 400);
        }

        $cursoConcluido = $this->usuarioConcluiuCurso($usuarioId);
        if (!$cursoConcluido) {
            jsonResponse([
                'success' => true,
                'cursoConcluido' => false,
                'aprovado' => false,
                'tentativas' => [],
                'credencial' => null
            ]);
        }

        $tentativasRows = dbFetchAll("
            SELECT id, usuario_id, aprovado, acertos, total_questoes, nota_pct, questoes_json, respostas_json, criado_em
            FROM tentativas_prova
            WHERE usuario_id = :uId
            ORDER BY id ASC
        ", [':uId' => $usuarioId]);

        $tentativas = [];
        $aprovado = false;

        foreach ($tentativasRows as $row) {
            $foiAprovado = (int)($row['aprovado'] ?? 0) === 1;
            if ($foiAprovado) {
                $aprovado = true;
            }
            $tentativas[] = [
                'id' => (int)$row['id'],
                'usuario_id' => (int)$row['usuario_id'],
                'aprovado' => $foiAprovado,
                'acertos' => (int)$row['acertos'],
                'totalQuestoes' => (int)$row['total_questoes'],
                'notaPct' => (int)$row['nota_pct'],
                'questoesIds' => json_decode($row['questoes_json'] ?? '[]', true) ?: [],
                'respostas' => json_decode($row['respostas_json'] ?? '{}', true) ?: [],
                'data' => $row['criado_em']
            ];
        }

        $credencial = null;
        if ($aprovado) {
            $credRow = dbFetchOne("SELECT * FROM credenciais WHERE usuario_id = :uId", [':uId' => $usuarioId]);
            if ($credRow) {
                $credencial = [
                    'identificador' => $credRow['identificador'],
                    'tipoVeiculo' => $credRow['tipo_veiculo'],
                    'qrCodeUrl' => $this->buildVerificationUrl($credRow['identificador']),
                    'emitidaEm' => $credRow['emitida_em'],
                    'validadeAte' => $credRow['validade_ate'],
                    'status' => $credRow['status']
                ];
            }
        }

        jsonResponse([
            'success' => true,
            'cursoConcluido' => true,
            'aprovado' => $aprovado,
            'tentativas' => $tentativas,
            'credencial' => $credencial
        ]);
    }

    // --- REGISTRAR TENTATIVA DA PROVA ---
    public function registrarTentativaProva(): void {
        $this->ensureProvaTable();
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $usuarioId = (int)($data['usuario_id'] ?? $data['id'] ?? 0);

        if (!$usuarioId) {
            jsonResponse(['success' => false, 'message' => 'Usuário não informado.'], 400);
        }

        if (!$this->usuarioConcluiuCurso($usuarioId)) {
            jsonResponse(['success' => false, 'message' => 'Conclua o curso e a carga horária antes de realizar a prova.'], 403);
        }

        $aprovado = !empty($data['aprovado']) ? 1 : 0;
        $acertos = (int)($data['acertos'] ?? 0);
        $totalQuestoes = (int)($data['totalQuestoes'] ?? 0);
        $notaPct = (int)($data['notaPct'] ?? 0);
        $questoesJson = json_encode($data['questoesIds'] ?? []);
        $respostasJson = json_encode($data['respostas'] ?? []);
        $criadoEm = date('Y-m-d H:i:s');

        $bytes = function_exists('random_bytes') ? random_bytes(4) : openssl_random_pseudo_bytes(4);
        $identificadorTentativa = 'TENT-' . strtoupper(bin2hex($bytes));

        dbExecute("
            INSERT INTO tentativas_prova (identificador, usuario_id, aprovado, acertos, total_questoes, nota_pct, questoes_json, respostas_json, criado_em)
            VALUES (:ident, :uId, :aprov, :ac, :tot, :nota, :qJson, :rJson, :criado)
        ", [
            ':ident' => $identificadorTentativa,
            ':uId' => $usuarioId,
            ':aprov' => $aprovado,
            ':ac' => $acertos,
            ':tot' => $totalQuestoes,
            ':nota' => $notaPct,
            ':qJson' => $questoesJson,
            ':rJson' => $respostasJson,
            ':criado' => $criadoEm
        ]);

        $tentativasRows = dbFetchAll("
            SELECT id, identificador, usuario_id, aprovado, acertos, total_questoes, nota_pct, criado_em
            FROM tentativas_prova
            WHERE usuario_id = :uId
            ORDER BY id ASC
        ", [':uId' => $usuarioId]);

        $tentativas = array_map(static function ($r) {
            return [
                'id' => (int)$r['id'],
                'identificador' => $r['identificador'] ?? null,
                'usuario_id' => (int)$r['usuario_id'],
                'aprovado' => (int)($r['aprovado'] ?? 0) === 1,
                'acertos' => (int)$r['acertos'],
                'totalQuestoes' => (int)$r['total_questoes'],
                'notaPct' => (int)$r['nota_pct'],
                'data' => $r['criado_em']
            ];
        }, $tentativasRows);

        jsonResponse([
            'success' => true,
            'aprovado' => $aprovado === 1,
            'tentativas' => $tentativas
        ], 201);
    }

    // --- CONSULTAR CREDENCIAL DO ALUNO ---
    public function getCredencialAluno(int $usuarioId): void {
        if (!$this->usuarioConcluiuCurso($usuarioId)) {
            jsonResponse(['success' => false, 'message' => 'Curso não concluído.'], 403);
        }

        $cred = dbFetchOne("SELECT * FROM credenciais WHERE usuario_id = :uId", [':uId' => $usuarioId]);
        if (!$cred) {
            jsonResponse(['success' => false, 'message' => 'Credencial não emitida.'], 404);
        }

        jsonResponse([
            'success' => true,
            'credencial' => [
                'identificador' => $cred['identificador'],
                'tipoVeiculo' => $cred['tipo_veiculo'],
                'qrCodeUrl' => $this->buildVerificationUrl($cred['identificador']),
                'emitidaEm' => $cred['emitida_em'],
                'validadeAte' => $cred['validade_ate'],
                'status' => $cred['status']
            ]
        ]);
    }

    // --- EMISSÃO E PERSISTÊNCIA DE CREDENCIAL (1 para 1) ---
    public function emitirCredencial(): void {
        try {
            $this->ensureProvaTable();
            $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
            $usuarioId = (int)($data['usuario_id'] ?? $data['id'] ?? 0);

            if (!$usuarioId) {
                jsonResponse(['success' => false, 'message' => 'Usuário não informado.'], 400);
            }

            $usuario = dbFetchOne("SELECT * FROM usuarios WHERE id = :id", [':id' => $usuarioId]);
            if (!$usuario) {
                jsonResponse(['success' => false, 'message' => 'Usuário não encontrado.'], 404);
            }

            if (!$this->usuarioConcluiuCurso($usuarioId)) {
                jsonResponse([
                    'success' => false,
                    'message' => 'Você precisa concluir todos os módulos e a carga horária antes de emitir a credencial.'
                ], 403);
            }

            $aprovadoRow = dbFetchOne("
                SELECT id FROM tentativas_prova
                WHERE usuario_id = :uId AND aprovado = 1
                LIMIT 1
            ", [':uId' => $usuarioId]);

            if (!$aprovadoRow) {
                jsonResponse([
                    'success' => false,
                    'message' => 'É necessário ser aprovado na prova final antes de emitir a credencial.'
                ], 403);
            }

            $credencialExistente = dbFetchOne("SELECT * FROM credenciais WHERE usuario_id = :uId", [':uId' => $usuarioId]);

            if ($credencialExistente) {
                $qrUrl = $this->buildVerificationUrl($credencialExistente['identificador']);
                jsonResponse([
                    'success' => true,
                    'message' => 'Prova já realizada. Credencial recuperada.',
                    'credencial' => [
                        'identificador' => $credencialExistente['identificador'],
                        'tipoVeiculo' => $credencialExistente['tipo_veiculo'],
                        'qrCodeUrl' => $qrUrl,
                        'emitidaEm' => $credencialExistente['emitida_em'],
                        'validadeAte' => $credencialExistente['validade_ate'],
                        'status' => $credencialExistente['status']
                    ]
                ], 200);
                return;
            }

            $bytes = function_exists('random_bytes') ? random_bytes(4) : openssl_random_pseudo_bytes(4);
            $identificador = 'RS-' . strtoupper(bin2hex($bytes));
            $emitidaEm = date('Y-m-d H:i:s');
            $validadeAte = date('Y-m-d H:i:s', strtotime('+1 year'));
            $tipoVeiculo = $usuario['tipo_veiculo'] ?? 'bicicleta_eletrica';
            $qrCodePayload = $this->buildVerificationUrl($identificador);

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
                'qrCodeUrl' => $this->buildVerificationUrl($credencial['identificador']),
                'emitidaEm' => $credencial['emitida_em'],
                'validadeAte' => $credencial['validade_ate']
            ]
        ]);
    }

    public function handleNotFound(): void {
        jsonResponse(['success' => false, 'message' => 'Rota não encontrada.'], 404);
    }
}