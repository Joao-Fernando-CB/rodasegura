import sqlite3

def setup_credenciais_1to1(db_name="./db/database.sqlite"):
    schema = """
    PRAGMA foreign_keys = ON;

    -- Tabela de Credenciais (Relacionamento 1:1 com Usuários)
    CREATE TABLE IF NOT EXISTS credenciais (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER UNIQUE NOT NULL, -- UNIQUE garante relação 1 para 1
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
        cursor = conn.cursor()
        cursor.executescript(schema)
        
        # Garante a existência da coluna qr_code_url se a tabela já existia sem ela
        try:
            cursor.execute("ALTER TABLE credenciais ADD COLUMN qr_code_url TEXT NOT NULL DEFAULT '';")
        except sqlite3.OperationalError:
            pass
            
        print(f"Tabela 'credenciais' configurada com sucesso em '{db_name}'!")

if __name__ == "__main__":
    setup_credenciais_1to1()