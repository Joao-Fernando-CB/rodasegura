// js/api.js

function cursoEstaConcluidoParaApi() {
  const totalModulos = Array.isArray(window.MODULOS) ? window.MODULOS.length : 0;
  const concluidos = Array.isArray(window.state && window.state.modulosConcluidos)
    ? window.state.modulosConcluidos.length
    : 0;
  const segTotal = typeof segundosTotaisValidados === 'function' ? segundosTotaisValidados() : 0;
  const segMin = typeof horasMinDemo === 'function' ? horasMinDemo() : 0;

  return totalModulos > 0 && concluidos >= totalModulos && segTotal >= segMin;
}

function limparAprovacaoLocal() {
  if (!window.state) return;
  window.state.credencial = null;
  window.state.tentativas = [];
  try {
    localStorage.removeItem('rs_credencial');
  } catch (_) {}
}

async function apiSalvarProgresso(moduloId, segundos, concluido = false) {
  const u = window.state && window.state.usuario;
  const uId = u ? (u.id || u.usuario_id) : null;

  if (!uId) return;

  try {
    const response = await fetch(`${window.API_URL}/progresso`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: parseInt(uId, 10),
        modulo_id: String(moduloId),
        segundos: parseInt(segundos, 10),
        concluido: concluido ? 1 : 0
      })
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      console.warn('Servidor respondeu com erro ao salvar progresso:', data);
    }
  } catch (e) {
    console.error('Erro de conexão ao sincronizar progresso:', e);
  }
}

async function apiCarregarModulos() {
  try {
    const res = await fetch(`${window.API_URL}/modulos`);
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data) || json.data.length === 0) return;

    window.MODULOS = json.data.map((m, idx) => {
      const conteudo = (m.conteudo && typeof m.conteudo === 'object') ? m.conteudo : {};
      const checkpoint = (m.checkpoint && typeof m.checkpoint === 'object') ? m.checkpoint : {};

      return {
        id: m.id ?? `m${idx + 1}`,
        ordem: m.ordem ?? (idx + 1),
        titulo: m.titulo || `Módulo ${idx + 1}`,
        resumo: m.resumo || conteudo.descricao || '',
        duracao: parseInt(m.duracao_segundos ?? m.duracao ?? m.duracao_seg ?? 600, 10),
        conteudo,
        checkpoint
      };
    });
  } catch (e) {
    console.warn('Falha ao carregar módulos da API:', e);
  }
}

async function apiCarregarProgresso() {
  const u = window.state && window.state.usuario;
  const uId = u ? (u.id || u.usuario_id) : null;

  if (!uId) return;

  // Reseta estado em memória antes de carregar o que veio do banco
  window.state.progresso = {};
  window.state.modulosConcluidos = [];
  limparAprovacaoLocal();

  try {
    // 1. Carrega progresso das aulas
    const resProgresso = await fetch(`${window.API_URL}/progresso/${encodeURIComponent(uId)}`);
    if (resProgresso.ok) {
      const json = await resProgresso.json();
      if (json.success && Array.isArray(json.data)) {
        json.data.forEach(item => {
          const seg = parseInt(item.segundos_validados ?? item.segundos ?? 0, 10) || 0;
          window.state.progresso[item.modulo_id] = seg;
          if ((item.concluido == 1 || item.concluido === true) && !window.state.modulosConcluidos.includes(item.modulo_id)) {
            window.state.modulosConcluidos.push(item.modulo_id);
          }
        });
      }
    }

    // Se o curso ainda não foi concluído, não libera aprovação nem credencial
    if (!cursoEstaConcluidoParaApi()) {
      limparAprovacaoLocal();
      return;
    }

    // 2. Consulta tentativas/aprovação da prova no banco (se o endpoint existir)
    let aprovadoNaProva = false;
    try {
      const resProva = await fetch(`${window.API_URL}/prova/status?usuario_id=${encodeURIComponent(uId)}`);
      if (resProva.ok) {
        const jsonP = await resProva.json();
        if (jsonP && jsonP.success) {
          if (Array.isArray(jsonP.tentativas)) {
            window.state.tentativas = jsonP.tentativas;
          }
          aprovadoNaProva = !!(jsonP.aprovado || (Array.isArray(jsonP.tentativas) && jsonP.tentativas.some(t => t && t.aprovado === true)));
        }
      }
    } catch (_) {}

    // 3. Só busca/carrega credencial se o curso estiver concluído e houver aprovação
    if (aprovadoNaProva) {
      const resCredencial = await fetch(`${window.API_URL}/credencial/${encodeURIComponent(uId)}`);
      if (resCredencial.ok) {
        const jsonC = await resCredencial.json();
        if (jsonC.success && jsonC.credencial) {
          window.state.credencial = jsonC.credencial;
          localStorage.setItem('rs_credencial', JSON.stringify(jsonC.credencial));
          if (!window.state.tentativas.some(t => t && t.aprovado === true)) {
            window.state.tentativas.push({ aprovado: true });
          }
        }
      }
    }
  } catch (e) {
    console.error('Erro ao sincronizar estado do usuário:', e);
  }
}

async function apiSalvarTentativaProva(payloadTentativa = {}) {
  const u = window.state && window.state.usuario;
  const uId = u ? (u.id || u.usuario_id) : null;

  if (!uId) return null;

  if (!cursoEstaConcluidoParaApi()) {
    return { success: false, message: 'Conclua o curso e a carga horária antes de enviar a prova.' };
  }

  try {
    const res = await fetch(`${window.API_URL}/prova/tentativa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: parseInt(uId, 10),
        ...payloadTentativa
      })
    });

    const rawText = await res.text();
    let data = null;

    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch (_) {
      console.error('Resposta não-JSON em /prova/tentativa (status ' + res.status + '):', rawText);
      return null;
    }

    if (!res.ok || !data || !data.success) {
      console.warn('Falha ao salvar tentativa da prova:', res.status, data);
      return null;
    }

    if (Array.isArray(data.tentativas)) {
      window.state.tentativas = data.tentativas;
    }
    return data;
  } catch (e) {
    console.error('Erro de rede ao salvar tentativa da prova:', e);
    return null;
  }
}

async function apiEmitirCredencial(dadosProva = {}) {
  const u = window.state && window.state.usuario;
  const uId = u ? (u.id || u.usuario_id) : null;

  if (!uId) {
    alert('Erro: ID de usuário não encontrado para emissão.');
    return null;
  }

  if (!cursoEstaConcluidoParaApi()) {
    alert('Você precisa concluir todos os módulos e a carga horária mínima antes de emitir a credencial.');
    return null;
  }

  try {
    const res = await fetch(`${window.API_URL}/credencial/emitir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: parseInt(uId, 10),
        ...dadosProva
      })
    });

    const textData = await res.text();
    let data;
    try {
      data = JSON.parse(textData);
    } catch (err) {
      console.error('Resposta do servidor não veio em formato JSON válido:', textData);
      alert('O servidor respondeu com um erro interno. Verifique o console.');
      return null;
    }

    if (res.ok && data.success && data.credencial) {
      window.state.credencial = data.credencial;
      localStorage.setItem('rs_credencial', JSON.stringify(data.credencial));
      return data.credencial;
    }

    alert(data.message || 'Não foi possível emitir a credencial.');
  } catch (e) {
    console.error('Erro de conexão ao emitir credencial:', e);
  }
  return null;
}

async function apiVerificarCredencial(identificador) {
  try {
    const res = await fetch(`${window.API_URL}/verificar/${encodeURIComponent(identificador)}`);
    if (res.status === 404) return { encontrada: false };
    return await res.json();
  } catch (e) {
    console.error('Erro ao verificar credencial via API:', e);
    return { encontrada: false };
  }
}

async function perguntarIA(pergunta) {
  const contextos = retrieveKB(pergunta);
  if (contextos.length === 0) {
    return { ok: true, semFonte: true, texto: window.FALLBACK_MSG, contextos: [] };
  }
  const contextoTexto = contextos.map(c => {
    const overr = window.state.kbOverrides[c.id];
    const respostaEfetiva = overr ? overr.resposta : c.resposta;
    return `- Tema: ${c.tema}\n  Resposta-base: ${respostaEfetiva}\n  Norma: ${c.norma}\n  Artigo: ${c.artigo}\n  Fonte oficial: ${c.fonte}\n  Última verificação: ${c.ultimaVerificacao}`;
  }).join('\n\n');

  const systemPrompt = `Você é a IA "Tire sua dúvida" de uma plataforma brasileira de educação para condutores de bicicleta elétrica, ciclomotor e moto elétrica.

REGRA ABSOLUTA: responda SOMENTE com base nos trechos de legislação fornecidos abaixo. Nunca use conhecimento geral fora deles, nunca invente número de lei, artigo ou valor de multa. Se os trechos não cobrirem a pergunta sasegurança, responda EXATAMENTE e apenas com este texto, sem nada mais: "${window.FALLBACK_MSG}"

Trechos oficiais disponíveis:
${contextoTexto}`;

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 700,
        system: systemPrompt,
        messages: [{ role: 'user', content: pergunta }]
      })
    });
    const data = await resp.json();
    const texto = (data && data.content ? data.content : []).map(b => b.text || '').join('\n').trim();
    return { ok: true, semFonte: !texto, texto: texto || window.FALLBACK_MSG, contextos };
  } catch (e) {
    return { ok: false, semFonte: true, texto: window.FALLBACK_MSG, contextos, erro: String(e) };
  }
}