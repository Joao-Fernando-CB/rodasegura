import json
import os
import sqlite3

DEFAULT_DB = "./db/database.sqlite"
VIDEOS_JSON = "./modulos_videos.json"


def setup_credenciais_1to1(conn: sqlite3.Connection) -> None:
    schema = """
    PRAGMA foreign_keys = ON;

    -- Tabela de Credenciais (Relacionamento 1:1 com Usuários)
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
    cursor = conn.cursor()
    cursor.executescript(schema)

    try:
        cursor.execute("ALTER TABLE credenciais ADD COLUMN qr_code_url TEXT NOT NULL DEFAULT '';")
    except sqlite3.OperationalError:
        pass


def setup_modulos_videos(conn: sqlite3.Connection, json_path: str = VIDEOS_JSON) -> None:
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS modulos (
            id VARCHAR(10) PRIMARY KEY,
            ordem INTEGER NOT NULL,
            titulo VARCHAR(255) NOT NULL,
            resumo TEXT NOT NULL,
            duracao_segundos INTEGER NOT NULL,
            conteudo_json TEXT NOT NULL,
            checkpoint_json TEXT NOT NULL
        );
    """)

    if not os.path.exists(json_path):
        print(f"Aviso: '{json_path}' não encontrado; tabela 'modulos' verificada sem alterar registros.")
        return

    with open(json_path, "r", encoding="utf-8") as f:
        modulos = json.load(f)

    checkpoint_padrao = json.dumps({
        "pergunta": "Você está acompanhando o conteúdo deste módulo?",
        "opcoes": [
            "Sim, continuar aula",
            "Não"
        ],
        "corretaIndex": 0
    }, ensure_ascii=False)

    for m in modulos:
        ordem = int(m["ordem"])
        mod_id = f"m{ordem}"
        titulo = (m.get("titulo") or f"Módulo {ordem:02d}")[:255]
        conteudo = m.get("conteudo") if isinstance(m.get("conteudo"), dict) else {}
        videos = conteudo.get("videos") if isinstance(conteudo.get("videos"), list) else []
        qtd_videos = len(videos)

        resumo = f"{qtd_videos} vídeo(s) neste módulo."
        duracao_segundos = max(60, qtd_videos * 120)
        conteudo_json = m.get("conteudo_json") or json.dumps(conteudo, ensure_ascii=False)

        cursor.execute("""
            INSERT INTO modulos (id, ordem, titulo, resumo, duracao_segundos, conteudo_json, checkpoint_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                ordem = excluded.ordem,
                titulo = excluded.titulo,
                resumo = excluded.resumo,
                duracao_segundos = excluded.duracao_segundos,
                conteudo_json = excluded.conteudo_json
        """, (
            mod_id,
            ordem,
            titulo,
            resumo,
            duracao_segundos,
            conteudo_json,
            checkpoint_padrao
        ))

    print(f"{len(modulos)} módulo(s) sincronizado(s) a partir de '{json_path}'!")


def setup_database(db_name: str = DEFAULT_DB, json_path: str = VIDEOS_JSON) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(db_name)), exist_ok=True)
    with sqlite3.connect(db_name) as conn:
        setup_credenciais_1to1(conn)
        setup_modulos_videos(conn, json_path)
        conn.commit()
    print(f"Banco configurado com sucesso em '{db_name}'!")


if __name__ == "__main__":
    setup_database()