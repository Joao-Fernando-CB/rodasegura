// js/api.js

async function apiSalvarProgresso(moduloId, segundos, concluido = false) {
  const uId = window.state.usuario?.id || window.state.usuario?.usuario_id;
  if (!uId) return;
  try {
    await fetch(`${window.API_URL}/progresso`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: uId,
        modulo_id: moduloId,
        segundos: segundos,
        concluido: concluido ? 1 : 0
      })
    });
  } catch (e) {
    console.error('Erro ao sincronizar progresso com a API:', e);
  }
}

async function apiCarregarProgresso() {
  const uId = window.state.usuario?.id || window.state.usuario?.usuario_id;
  if (!uId) return;
  try {
    const res = await fetch(`${window.API_URL}/progresso/${uId}`);
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        json.data.forEach(item => {
          window.state.progresso[item.modulo_id] = item.segundos_validados;
          if (item.concluido && !window.state.modulosConcluidos.includes(item.modulo_id)) {
            window.state.modulosConcluidos.push(item.modulo_id);
          }
        });
      }
    }
  } catch (e) {
    console.error('Erro ao buscar progresso do banco:', e);
  }
}

async function apiEmitirCredencial() {
  const uId = window.state.usuario?.id || window.state.usuario?.usuario_id;
  if (!uId) return null;
  try {
    const res = await fetch(`${window.API_URL}/credencial/emitir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario_id: uId })
    });
    const data = await res.json();
    if (data.success) {
      window.state.credencial = data.credencial;
      localStorage.setItem('rs_credencial', JSON.stringify(data.credencial));
      return data.credencial;
    }
  } catch (e) {
    console.error('Erro ao emitir credencial via API:', e);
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

REGRA ABSOLUTA: responda SOMENTE com base nos trechos de legislação fornecidos abaixo. Nunca use conhecimento geral fora deles, nunca invente número de lei, artigo ou valor de multa. Se os trechos não cobrirem a pergunta com segurança, responda EXATAMENTE e apenas com este texto, sem nada mais: "${window.FALLBACK_MSG}"

Quando os trechos cobrirem a pergunta, formate a resposta em português, de forma simples e direta, exatamente assim:
Resposta: <explicação simples em 2-4 frases>
Base legal: <norma e artigo>
Fonte oficial: <link>
Última atualização da fonte: <data>

Trechos oficiais disponíveis para esta pergunta:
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
    if (!texto) {
      return { ok: true, semFonte: true, texto: window.FALLBACK_MSG, contextos };
    }
    return { ok: true, semFonte: false, texto, contextos };
  } catch (e) {
    return { ok: false, semFonte: true, texto: window.FALLBACK_MSG, contextos, erro: String(e) };
  }
}