import sqlite3

def init_db(db_name="database.sqlite"):
    schema = """
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_completo VARCHAR(255) NOT NULL,
        cpf_hash VARCHAR(64) UNIQUE NOT NULL,
        cpf_mascarado VARCHAR(14) NOT NULL,
        data_nascimento DATE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        telefone VARCHAR(20),
        senha_hash VARCHAR(255) NOT NULL,
        estado CHAR(2) NOT NULL,
        municipio VARCHAR(100) NOT NULL,
        tipo_veiculo VARCHAR(50) NOT NULL,
        is_menor TINYINT(1) DEFAULT 0,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS responsaveis (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        nome_completo VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        telefone VARCHAR(20),
        consentimento_em DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS progresso (
        usuario_id INTEGER NOT NULL,
        modulo_id VARCHAR(10) NOT NULL,
        segundos_validados INTEGER DEFAULT 0,
        concluido TINYINT(1) DEFAULT 0,
        PRIMARY KEY (usuario_id, modulo_id),
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tentativas_prova (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        identificador VARCHAR(50) NOT NULL,
        iniciada_em DATETIME DEFAULT CURRENT_TIMESTAMP,
        finalizada_em DATETIME,
        nota INTEGER,
        acertos INTEGER,
        aprovado TINYINT(1) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'em_andamento',
        motivo_invalidacao TEXT,
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS credenciais (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER UNIQUE NOT NULL,
        identificador VARCHAR(50) UNIQUE NOT NULL,
        tipo_veiculo VARCHAR(50) NOT NULL,
        emitida_em DATETIME DEFAULT CURRENT_TIMESTAMP,
        validade_ate DATETIME NOT NULL,
        status VARCHAR(20) DEFAULT 'valida',
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );
    """

    with sqlite3.connect(db_name) as conn:
        conn.executescript(schema)
        print(f"Banco de dados '{db_name}' inicializado com sucesso!")


def upgrade_db(db_name="database.sqlite"):
    schema = """
    PRAGMA foreign_keys = ON;

    -- Tabela de Módulos/Aulas
    CREATE TABLE IF NOT EXISTS modulos (
        id VARCHAR(10) PRIMARY KEY,
        ordem INTEGER NOT NULL,
        titulo VARCHAR(255) NOT NULL,
        resumo TEXT NOT NULL,
        duracao_segundos INTEGER NOT NULL,
        conteudo_json TEXT NOT NULL, -- Array de tópicos
        checkpoint_json TEXT NOT NULL -- Pergunta + opções + resposta correta
    );

    -- Tabela de Questões da Prova Final
    CREATE TABLE IF NOT EXISTS questoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pergunta TEXT NOT NULL,
        opcoes_json TEXT NOT NULL,
        resposta_correta_index INTEGER NOT NULL
    );

    -- Atualiza as tabelas existentes
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_completo VARCHAR(255) NOT NULL,
        cpf_hash VARCHAR(64) UNIQUE NOT NULL,
        cpf_mascarado VARCHAR(14) NOT NULL,
        data_nascimento DATE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        telefone VARCHAR(20),
        senha_hash VARCHAR(255) NOT NULL,
        estado CHAR(2) NOT NULL,
        municipio VARCHAR(100) NOT NULL,
        tipo_veiculo VARCHAR(50) NOT NULL,
        is_menor TINYINT(1) DEFAULT 0,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS progresso (
        usuario_id INTEGER NOT NULL,
        modulo_id VARCHAR(10) NOT NULL,
        segundos_validados INTEGER DEFAULT 0,
        concluido TINYINT(1) DEFAULT 0,
        atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (usuario_id, modulo_id),
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        FOREIGN KEY(modulo_id) REFERENCES modulos(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS credenciais (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER UNIQUE NOT NULL,
        identificador VARCHAR(50) UNIQUE NOT NULL,
        tipo_veiculo VARCHAR(50) NOT NULL,
        qr_code_url TEXT NOT NULL,
        emitida_em DATETIME DEFAULT CURRENT_TIMESTAMP,
        validade_ate DATETIME NOT NULL,
        status VARCHAR(20) DEFAULT 'valida',
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );
    """

    with sqlite3.connect(db_name) as conn:
        conn.executescript(schema)
        print(f"Schema atualizado com sucesso em '{db_name}'!")

if __name__ == "__main__":
    upgrade_db()