// js/api.js

async function apiSalvarProgresso(moduloId, segundos, concluido = false) {
  const u = window.state.usuario;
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

async function apiCarregarProgresso() {
  const u = window.state.usuario;
  const uId = u ? (u.id || u.usuario_id) : null;
  
  if (!uId) return;

  try {
    // 1. Carrega progresso das aulas
    const resProgresso = await fetch(`${window.API_URL}/progresso/${uId}`);
    if (resProgresso.ok) {
      const json = await resProgresso.json();
      if (json.success && Array.isArray(json.data)) {
        json.data.forEach(item => {
          window.state.progresso[item.modulo_id] = item.segundos_validados;
          if (item.concluido == 1 && !window.state.modulosConcluidos.includes(item.modulo_id)) {
            window.state.modulosConcluidos.push(item.modulo_id);
          }
        });
      }
    }

    // 2. Carrega credencial emitida e marca tentativa aprovada
    const resCredencial = await fetch(`${window.API_URL}/credencial/emitir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario_id: parseInt(uId, 10) })
    });
    
    if (resCredencial.ok) {
      const jsonC = await resCredencial.json();
      if (jsonC.success && jsonC.credencial) {
        window.state.credencial = jsonC.credencial;
        localStorage.setItem('rs_credencial', JSON.stringify(jsonC.credencial));
        
        // Marca na memória local para travar todas as telas
        if (!window.state.tentativas.some(t => t.aprovado)) {
          window.state.tentativas.push({ aprovado: true });
        }
      }
    }
  } catch (e) {
    console.error('Erro ao sincronizar estado do usuário:', e);
  }
}

async function apiEmitirCredencial() {
  const u = window.state.usuario;
  const uId = u ? (u.id || u.usuario_id) : null;

  if (!uId) {
    alert("Erro: ID de usuário não encontrado para emissão.");
    return null;
  }

  try {
    const res = await fetch(`${window.API_URL}/credencial/emitir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario_id: parseInt(uId, 10) })
    });
    
    // Captura o texto puro primeiro para diagnosticar antes de converter em JSON
    const textData = await res.text();
    let data;
    try {
      data = JSON.parse(textData);
    } catch (err) {
      console.error("Resposta do servidor não veio em formato JSON válido:", textData);
      alert("O servidor respondeu com um erro interno. Verifique o console.");
      return null;
    }

    if (res.ok && data.success) {
      window.state.credencial = data.credencial;
      localStorage.setItem('rs_credencial', JSON.stringify(data.credencial));
      return data.credencial;
    } else {
      alert(data.message || "Não foi possível emitir a credencial.");
    }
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