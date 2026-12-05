// js/views.js

let ytPlayerInstance = null;
let ytVideoIdMontado = null;
const APOSTILA_COMPLETA_URL = 'https://drive.google.com/file/d/1cn1lF8BdJ4mmNmJa8k7AZvxnGrGwZI_V/view?usp=sharing';

const BANCO_QUESTOES = [
  {
    id: 'q01',
    pergunta: 'Qual é o limite de velocidade assistida por motor em uma bicicleta elétrica equiparada para circulação em vias públicas?',
    opcoes: [
      { valor: 'a', texto: 'a) Até 25 km/h (com pedal assistido e sem acelerador manual/de mão)' },
      { valor: 'b', texto: 'b) Até 50 km/h em qualquer via urbana' },
      { valor: 'c', texto: 'c) Não há limite definido por norma de trânsito' }
    ],
    correta: 'a'
  },
  {
    id: 'q02',
    pergunta: 'Em regra, onde é permitida a circulação de bicicletas elétricas equiparadas quando não há ciclovia ou ciclofaixa?',
    opcoes: [
      { valor: 'a', texto: 'a) Exclusivamente sobre as calçadas destinadas a pedestres' },
      { valor: 'b', texto: 'b) Nos bordos da pista de rolamento, no mesmo sentido dos demais veículos, com preferência sobre os automotores' },
      { valor: 'c', texto: 'c) Na contramão de direção para facilitar a visualização' }
    ],
    correta: 'b'
  },
  {
    id: 'q03',
    pergunta: 'Sobre o uso de calçadas por bicicletas elétricas e equipamentos de mobilidade individual:',
    opcoes: [
      { valor: 'a', texto: 'a) É livre em alta velocidade desde que o condutor buzine' },
      { valor: 'b', texto: 'b) Só é admitida quando devidamente sinalizada e autorizada pelo órgão com circunscrição sobre a via, em velocidade reduzida e respeitando o pedestre' },
      { valor: 'c', texto: 'c) Substitui a ciclofaixa mesmo quando ela existe ao lado' }
    ],
    correta: 'b'
  },
  {
    id: 'q04',
    pergunta: 'Qual é a regra básica de conduta em relação ao ciclomotor (incluindo equivalentes elétricos dentro da categoria de ciclomotor)?',
    opcoes: [
      { valor: 'a', texto: 'a) Exige habilitação/autorização conforme a legislação vigente, uso de capacete e circulação na via, não em calçada' },
      { valor: 'b', texto: 'b) Pode circular livremente em calçadas e praças públicas' },
      { valor: 'c', texto: 'c) Dispensa qualquer equipamento de segurança ou atenção à sinalização viária' }
    ],
    correta: 'a'
  },
  {
    id: 'q05',
    pergunta: 'Na direção defensiva de veículos elétricos leves em vias urbanas, qual atitude reduz significativamente o risco de sinistros?',
    opcoes: [
      { valor: 'a', texto: 'a) Manter distância de segurança, sinalizar mudanças de direção com antecedência e redobrar atenção em pontos cegos e conversões' },
      { valor: 'b', texto: 'b) Costurar entre veículos parados ou em movimento pela direita sem sinalizar' },
      { valor: 'c', texto: 'c) Confiar que os demais motoristas sempre vão enxergar o veículo silencioso' }
    ],
    correta: 'a'
  },
  {
    id: 'q06',
    pergunta: 'Em cruzamentos sem semáforo ou agente de trânsito, quem tem preferência de passagem quando veículos se aproximam em fluxo regular?',
    opcoes: [
      { valor: 'a', texto: 'a) O veículo que vier pela direita do condutor, observadas as demais regras de circulação e preferência' },
      { valor: 'b', texto: 'b) Sempre o veículo elétrico por ser menos poluente' },
      { valor: 'c', texto: 'c) Quem estiver em maior velocidade' }
    ],
    correta: 'a'
  },
  {
    id: 'q07',
    pergunta: 'Qual é a conduta correta ao aproximar-se de uma faixa de pedestres onde há travessia em andamento ou intenção clara de atravessar?',
    opcoes: [
      { valor: 'a', texto: 'a) Reduzir a velocidade e parar para assegurar a travessia do pedestre' },
      { valor: 'b', texto: 'b) Manter a velocidade caso não haja semáforo para veículos' },
      { valor: 'c', texto: 'c) Passar rente ao pedestre para economizar tempo' }
    ],
    correta: 'a'
  },
  {
    id: 'q08',
    pergunta: 'Ao trafegar à noite ou sob chuva/baixa visibilidade, qual cuidado é essencial para o condutor?',
    opcoes: [
      { valor: 'a', texto: 'a) Garantir sinalização luminosa/refletiva visível, aumentar a distância de frenagem e reduzir a velocidade' },
      { valor: 'b', texto: 'b) Desligar as luzes para economizar bateria durante o trajeto' },
      { valor: 'c', texto: 'c) Subir na calçada para fugir dos faróis dos carros' }
    ],
    correta: 'a'
  },
  {
    id: 'q09',
    pergunta: 'Sobre o uso de fones de ouvido ou celular durante a condução em via pública:',
    opcoes: [
      { valor: 'a', texto: 'a) Compromete a atenção auditiva e visual ao trânsito e deve ser evitado/proibido conforme a norma aplicável' },
      { valor: 'b', texto: 'b) É recomendado para ouvir música em volume alto e melhorar o ritmo da pedalada' },
      { valor: 'c', texto: 'c) Não afeta a segurança viária em ciclovias ou vias locais' }
    ],
    correta: 'a'
  },
  {
    id: 'q10',
    pergunta: 'O que caracteriza a frenagem segura em superfícies molhadas ou com piso escorregadio?',
    opcoes: [
      { valor: 'a', texto: 'a) Acionar os freios de forma progressiva e antecipada, evitando travamento brusco das rodas' },
      { valor: 'b', texto: 'b) Acionar apenas o freio dianteiro com força máxima de uma só vez' },
      { valor: 'c', texto: 'c) Esperar estar bem próximo do obstáculo para frear com tudo' }
    ],
    correta: 'a'
  }
];

const QTD_QUESTOES_POR_PROVA = 5;
const NOTA_MINIMA_APROVACAO = 0.7; // 70%

function sortearQuestoesProva(banco, quantidade) {
  const copia = [...banco];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, Math.min(quantidade, copia.length));
}

function obterUsuarioIdAtual() {
  const u = window.state && window.state.usuario;
  return u ? (u.id || u.usuario_id || null) : null;
}

function obterChaveProvaSessao() {
  const uid = obterUsuarioIdAtual() || 'anonimo';
  return `rs_prova_sorteio_${uid}`;
}

function obterOuSortearQuestoesDaProva() {
  const chave = obterChaveProvaSessao();
  try {
    const raw = sessionStorage.getItem(chave);
    if (raw) {
      const idsSalvos = JSON.parse(raw);
      if (Array.isArray(idsSalvos) && idsSalvos.length > 0) {
        const recuperadas = idsSalvos
          .map(id => BANCO_QUESTOES.find(q => q.id === id))
          .filter(Boolean);
        if (recuperadas.length === idsSalvos.length) {
          return recuperadas;
        }
      }
    }
  } catch (_) {}

  const sorteadas = sortearQuestoesProva(BANCO_QUESTOES, QTD_QUESTOES_POR_PROVA);
  try {
    sessionStorage.setItem(chave, JSON.stringify(sorteadas.map(q => q.id)));
  } catch (_) {}
  return sorteadas;
}

function limparSorteioProvaSessao() {
  try {
    sessionStorage.removeItem(obterChaveProvaSessao());
  } catch (_) {}
}

function cursoEstaConcluidoParaProva() {
  const totalModulos = Array.isArray(window.MODULOS) ? window.MODULOS.length : 0;
  const concluidos = Array.isArray(window.state.modulosConcluidos) ? window.state.modulosConcluidos.length : 0;
  const segTotal = typeof segundosTotaisValidados === 'function' ? segundosTotaisValidados() : 0;
  const segMin = typeof horasMinDemo === 'function' ? horasMinDemo() : 0;
  return totalModulos > 0 && concluidos >= totalModulos && segTotal >= segMin;
}

function usuarioJaFoiAprovadoNaProva() {
  if (!window.state || !window.state.usuario) return false;
  if (!cursoEstaConcluidoParaProva()) return false;

  const uidAtual = String(obterUsuarioIdAtual() || '');

  const cred = window.state.credencial;
  if (cred && cred.identificador) {
    const uidCred = String(cred.usuario_id || cred.usuarioId || '');
    if (!uidCred || uidCred === uidAtual) {
      return true;
    }
  }

  const tentativas = Array.isArray(window.state.tentativas) ? window.state.tentativas : [];
  return tentativas.some(t => {
    if (!t || t.aprovado !== true) return false;
    const uidTent = String(t.usuario_id || t.usuarioId || '');
    return !uidTent || !uidAtual || uidTent === uidAtual;
  });
}

async function sincronizarProvaComBanco() {
  const uid = obterUsuarioIdAtual();
  if (!uid || !window.API_URL) return;

  try {
    const res = await fetch(`${window.API_URL}/prova/status?usuario_id=${encodeURIComponent(uid)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.success) {
      if (Array.isArray(data.tentativas)) {
        window.state.tentativas = data.tentativas;
      }
      if (data.aprovado && data.credencial) {
        window.state.credencial = data.credencial;
      }
    }
  } catch (_) {}
}

async function persistirTentativaProvaNoBanco(payloadTentativa) {
  if (typeof apiSalvarTentativaProva === 'function') {
    try {
      const resp = await apiSalvarTentativaProva(payloadTentativa);
      if (resp && resp.tentativas && Array.isArray(resp.tentativas)) {
        window.state.tentativas = resp.tentativas;
      }
      return resp;
    } catch (_) {}
  }

  const uid = obterUsuarioIdAtual();
  if (uid && window.API_URL) {
    try {
      const res = await fetch(`${window.API_URL}/prova/tentativa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: uid,
          ...payloadTentativa
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.tentativas)) {
          window.state.tentativas = data.tentativas;
        }
        return data;
      }
    } catch (_) {}
  }

  if (!Array.isArray(window.state.tentativas)) {
    window.state.tentativas = [];
  }
  window.state.tentativas.push({
    usuario_id: uid,
    ...payloadTentativa,
    data: new Date().toISOString()
  });
  return { success: true };
}

window.onYouTubeIframeAPIReady = function () {
  if (window.state && window.state.view === 'aula' && window.state.aulaAtiva) {
    ytVideoIdMontado = null;
    renderAulaConteudoDinamico();
  }
};

function destruirYtPlayer() {
  if (ytPlayerInstance && typeof ytPlayerInstance.destroy === 'function') {
    try {
      ytPlayerInstance.destroy();
    } catch (_) {}
  }
  ytPlayerInstance = null;
  ytVideoIdMontado = null;
}

function pausarContagem() {
  const a = window.state.aulaAtiva;
  if (!a) return;
  a.rodando = false;
  if (a.intervalId) {
    clearInterval(a.intervalId);
    a.intervalId = null;
  }
}

function bloquearPorSaidaDeTela() {
  const a = window.state.aulaAtiva;
  if (!a || window.state.view !== 'aula' || a.segundos >= a.total) return;

  a.saiuDaTela = true;
  pausarContagem();

  if (ytPlayerInstance && typeof ytPlayerInstance.pauseVideo === 'function') {
    try {
      ytPlayerInstance.pauseVideo();
    } catch (_) {}
  }

  atualizarHUDTempo();
}

function liberarRetornoTela() {
  const a = window.state.aulaAtiva;
  if (!a || window.state.view !== 'aula' || a.segundos >= a.total) return;
  if (a.saiuDaTela) {
    a.saiuDaTela = false;
    atualizarHUDTempo();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    bloquearPorSaidaDeTela();
  } else {
    liberarRetornoTela();
  }
});

window.addEventListener('blur', () => {
  bloquearPorSaidaDeTela();
});

window.addEventListener('focus', () => {
  if (!document.hidden) {
    liberarRetornoTela();
  }
});

function contabilizarVideoConcluido() {
  const a = window.state.aulaAtiva;
  const modulo = window.MODULOS.find(m => String(m.id) === String(a && a.moduloId));
  if (!a || !modulo) return;

  pausarContagem();

  if (a.saiuDaTela || document.hidden || !document.hasFocus()) {
    a.saiuDaTela = true;
    atualizarHUDTempo();
    return;
  }

  const videos = modulo.conteudo && Array.isArray(modulo.conteudo.videos) ? modulo.conteudo.videos : [];
  const videoAtual = videos[a.videoIndex || 0];

  if (!Array.isArray(a.videosConcluidos)) {
    a.videosConcluidos = [];
  }

  const chaveVideo = videoAtual
    ? (videoAtual.youtube_id || videoAtual.video_id || videoAtual.titulo || String(a.videoIndex || 0))
    : String(a.videoIndex || 0);

  if (!a.videosConcluidos.includes(chaveVideo)) {
    a.videosConcluidos.push(chaveVideo);
  }

  if (videos.length > 1) {
    const ganhoPorVideo = Math.ceil(a.total / videos.length);
    a.segundos = Math.min(a.total, a.segundos + ganhoPorVideo);
  } else {
    a.segundos = a.total;
  }

  const checkpointAos = Math.floor(a.total / 2);
  if (a.segundos >= checkpointAos && !a.checkpointRespondido) {
    a.checkpointMostrado = true;
  }

  window.state.progresso[a.moduloId] = a.segundos;
  const concluido = a.segundos >= a.total;

  if (concluido && !window.state.modulosConcluidos.includes(a.moduloId)) {
    window.state.modulosConcluidos.push(a.moduloId);
  }

  if (typeof apiSalvarProgresso === 'function') {
    apiSalvarProgresso(a.moduloId, a.segundos, concluido);
  }

  renderAulaConteudoDinamico();
}

function atualizarHUDTempo() {
  const a = window.state.aulaAtiva;
  if (!a) return;
  const pct = a.total > 0 ? Math.round((a.segundos / a.total) * 100) : 0;
  const badge = document.getElementById('badge-status-aula');
  const contador = document.getElementById('contador-tempo-aula');
  const barra = document.getElementById('barra-progresso-aula');

  if (badge) {
    if (a.saiuDaTela) {
      badge.className = 'badge badge-warn';
      badge.textContent = '⚠ Saiu da tela (não contabiliza)';
    } else if (a.rodando) {
      badge.className = 'badge badge-live';
      badge.textContent = '● Assistindo na tela (conta ao concluir)';
    } else {
      badge.className = 'badge badge-off';
      badge.textContent = 'Pausado / Aguardando conclusão';
    }
  }
  if (contador) {
    contador.textContent = `${formatarSegundos(a.segundos)} / ${formatarSegundos(a.total)}`;
  }
  if (barra) {
    barra.style.width = `${pct}%`;
  }
}

function setView(v) {
  pararAula();
  window.state.view = v;
  render();
  window.scrollTo(0, 0);
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = topbarHTML() + '<main>' + viewHTML() + '</main>' + footerHTML();
  bindTopbar();
  const binders = {
    landing: bindLanding, cadastro: bindCadastro, login: bindLogin, dashboard: bindDashboard,
    curso: bindCurso, aula: bindAula, horas: bindHoras, duvida: bindDuvida, legislacao: bindLegislacao,
    prova: bindProva, credencial: bindCredencial, verificar: bindVerificar, admin: bindAdmin,
  };
  if (binders[window.state.view]) binders[window.state.view]();
}

function viewHTML() {
  switch (window.state.view) {
    case 'landing': return renderLanding();
    case 'cadastro': return renderCadastro();
    case 'login': return renderLogin();
    case 'dashboard': return renderDashboard();
    case 'curso': return renderCurso();
    case 'aula': return renderAula();
    case 'horas': return renderHoras();
    case 'duvida': return renderDuvida();
    case 'legislacao': return renderLegislacao();
    case 'prova': return renderProva();
    case 'credencial': return renderCredencial();
    case 'verificar': return renderVerificar();
    case 'admin': return renderAdmin();
    default: return renderLanding();
  }
}

function topbarHTML() {
  const logado = !!window.state.usuario;
  const jaFezProva = usuarioJaFoiAprovadoNaProva();

  let itens = [];
  if (logado) {
    itens = [
      ['dashboard', 'Painel'],
      ['curso', 'Formação'],
      ['horas', 'Horas'],
      ['prova', jaFezProva ? 'Prova (Concluída)' : 'Prova'],
      ['credencial', 'Credencial'],
      ['duvida', 'Tire sua dúvida'],
      ['legislacao', 'Legislação']
    ];
  } else {
    itens = [['legislacao', 'Legislação'], ['verificar', 'Verificar credencial']];
  }

  const navBtns = itens.map(([v, label]) =>
    `<button class="navbtn ${window.state.view === v ? 'active' : ''}" data-nav="${v}">${label}</button>`
  ).join('');

  let right = '';
  if (logado) {
    right = `
      ${window.state.isAdmin ? `<button class="navbtn ghost ${window.state.view === 'admin' ? 'active' : ''}" data-nav="admin">Admin</button>` : ''}
      <span class="pill mono">${escapeHTML((window.state.usuario.nome_completo || window.state.usuario.nomeCompleto || '').split(' ')[0])}</span>
      <button class="navbtn ghost" id="btn-sair">Sair</button>`;
  } else {
    right = `
      <button class="navbtn ghost" data-nav="login">Entrar</button>
      <button class="btn btn-primary btn-sm" data-nav="cadastro">Começar formação</button>`;
  }

  return `
  <div class="topbar">
    <div class="brand" data-nav="${logado ? 'dashboard' : 'landing'}"><span class="brand-dot"></span>RodaSegura</div>
    <div class="topnav">${navBtns}${right}</div>
  </div>`;
}

function footerHTML() {
  return `<div class="footer">RodaSegura — Plataforma Educacional. Conteúdo educacional; não substitui CNH, ACC ou registro exigidos por lei.
    <div class="mt8"><button class="link-btn small" data-nav="admin">Área administrativa</button></div>
  </div>`;
}

function bindTopbar() {
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => setView(el.getAttribute('data-nav')));
  });
  const sair = document.getElementById('btn-sair');
  if (sair) sair.addEventListener('click', fazerLogout);
}

function fazerLogout() {
  limparSorteioProvaSessao();
  window.state.usuario = null;
  window.state.credencial = null;
  window.state.progresso = {};
  window.state.modulosConcluidos = [];
  window.state.tentativas = [];
  localStorage.removeItem('rs_usuario');
  localStorage.removeItem('rs_credencial');
  window.state.isAdmin = false;
  setView('landing');
}

function renderLanding() {
  return `
  <section class="hero">
    <div class="lane lane-anim" style="top:0;"></div>
    <div class="hero-inner">
      <div class="eyebrow">🚦 Educação para mobilidade elétrica</div>
      <h1>Aprenda. <span class="accent">Conduza com segurança.</span><br>Conheça seus direitos e deveres.</h1>
      <p class="lede">Curso, prova e credencial digital para condutores de bicicleta elétrica, ciclomotor e moto elétrica — com todo o conteúdo jurídico rastreado até a fonte oficial (CONTRAN, CTB, DETRAN).</p>
      <div class="hero-ctas">
        <button class="btn btn-primary" data-nav="cadastro">Começar formação</button>
        <button class="btn btn-secondary" data-nav="duvida">Tire sua dúvida</button>
      </div>
    </div>
  </section>`;
}
function bindLanding() {}

function renderCadastro() {
  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Criar sua conta</h2>
    <p class="muted mt8 mb24">Preencha os dados abaixo para iniciar sua formação e registrar seu progresso no sistema.</p>
    <form id="form-cadastro" class="card">
      <div class="field">
        <label for="c-nome">Nome completo</label>
        <input type="text" id="c-nome" required placeholder="Seu nome completo">
      </div>
      <div class="field-row">
        <div class="field">
          <label for="c-cpf">CPF</label>
          <input type="text" id="c-cpf" required placeholder="000.000.000-00" maxlength="14">
          <div class="error-text" id="err-cpf" style="display:none;">CPF inválido. Confira os números digitados.</div>
        </div>
        <div class="field">
          <label for="c-nasc">Data de nascimento</label>
          <input type="date" id="c-nasc" required>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="c-email">E-mail</label>
          <input type="email" id="c-email" required placeholder="voce@email.com">
        </div>
        <div class="field">
          <label for="c-tel">Telefone</label>
          <input type="tel" id="c-tel" placeholder="(00) 00000-0000">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="c-estado">Estado</label>
          <select id="c-estado" required>
            <option value="">Selecione</option>
            ${['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'].map(uf => `<option value="${uf}">${uf}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="c-municipio">Município</label>
          <input type="text" id="c-municipio" required placeholder="Seu município">
        </div>
      </div>
      <div class="field">
        <label for="c-veiculo">Tipo de veículo</label>
        <select id="c-veiculo" required>
          <option value="bicicleta_eletrica">Bicicleta elétrica</option>
          <option value="ciclomotor">Ciclomotor</option>
          <option value="moto_eletrica">Moto elétrica</option>
          <option value="emia">Equipamento de mobilidade individual (patinete, etc.)</option>
        </select>
      </div>
      <div class="field">
        <label for="c-senha">Senha</label>
        <input type="password" id="c-senha" required minlength="6" placeholder="Mínimo 6 caracteres">
      </div>

      <div id="bloco-menor" style="display:none;">
        <div class="divider"></div>
        <div class="badge badge-warn mb12">Cadastro de menor de idade detectado</div>
        <fieldset>
          <legend>Dados do responsável legal</legend>
          <div class="field">
            <label for="r-nome">Nome completo do responsável</label>
            <input type="text" id="r-nome" placeholder="Nome do responsável">
          </div>
          <div class="field-row">
            <div class="field">
              <label for="r-email">E-mail do responsável</label>
              <input type="email" id="r-email" placeholder="responsavel@email.com">
            </div>
            <div class="field">
              <label for="r-tel">Telefone do responsável</label>
              <input type="tel" id="r-tel" placeholder="(00) 00000-0000">
            </div>
          </div>
          <label style="display:flex;gap:9px;align-items:flex-start;font-size:13px;color:var(--texto-dim);cursor:pointer;">
            <input type="checkbox" id="r-consentimento" style="width:auto;margin-top:3px;">
            <span>Como responsável, autorizo a criação desta conta.</span>
          </label>
        </fieldset>
      </div>

      <div class="error-text mb12" id="err-geral" style="display:none;"></div>
      <button type="submit" class="btn btn-primary btn-block">Criar conta e começar</button>
      <p class="small muted center mt12">Já tem conta? <button type="button" class="link-btn" data-nav="login">Entrar</button></p>
    </form>
  </section>`;
}

function bindCadastro() {
  const cpfInput = document.getElementById('c-cpf');
  cpfInput.addEventListener('input', () => { cpfInput.value = formatarCPFInput(cpfInput.value); });

  const nasc = document.getElementById('c-nasc');
  const blocoMenor = document.getElementById('bloco-menor');
  nasc.addEventListener('change', () => {
    const idade = calcularIdade(nasc.value);
    blocoMenor.style.display = (idade !== null && idade < 18) ? 'block' : 'none';
  });

  document.getElementById('form-cadastro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errGeral = document.getElementById('err-geral');
    const errCpf = document.getElementById('err-cpf');
    errGeral.style.display = 'none'; errCpf.style.display = 'none';

    const cpf = document.getElementById('c-cpf').value;
    if (!validarCPF(cpf)) { errCpf.style.display = 'block'; return; }

    const dataNasc = document.getElementById('c-nasc').value;
    const idade = calcularIdade(dataNasc);
    if (idade === null || idade < 0) { errGeral.textContent = 'Informe uma data de nascimento válida.'; errGeral.style.display = 'block'; return; }
    const isMenor = idade < 18;

    let responsavelData = null;
    if (isMenor) {
      const rNome = document.getElementById('r-nome').value.trim();
      const rConsent = document.getElementById('r-consentimento').checked;
      if (!rNome || !rConsent) {
        errGeral.textContent = 'Para menores de idade, é necessário informar o responsável e confirmar o consentimento.';
        errGeral.style.display = 'block';
        return;
      }
      responsavelData = {
        nomeCompleto: rNome,
        email: document.getElementById('r-email').value.trim(),
        telefone: document.getElementById('r-tel').value.trim()
      };
    }

    const senha = document.getElementById('c-senha').value;
    const senhaHash = await hashTexto(senha);
    const cpfHash = await hashTexto(cpf.replace(/\D/g, ''));

    const payload = {
      nomeCompleto: document.getElementById('c-nome').value.trim(),
      cpfHash,
      cpfMascarado: mascararCPF(cpf),
      dataNascimento: dataNasc,
      email: document.getElementById('c-email').value.trim(),
      telefone: document.getElementById('c-tel').value.trim(),
      senhaHash,
      estado: document.getElementById('c-estado').value,
      municipio: document.getElementById('c-municipio').value.trim(),
      tipoVeiculo: document.getElementById('c-veiculo').value,
      isMenor,
      responsavel: responsavelData
    };

    try {
      const res = await fetch(`${window.API_URL}/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        errGeral.textContent = data.message || 'Erro ao realizar cadastro.';
        errGeral.style.display = 'block';
        return;
      }

      window.state.usuario = { id: data.usuario_id, ...payload };
      window.state.tentativas = [];
      localStorage.setItem('rs_usuario', JSON.stringify(window.state.usuario));
      if (typeof apiCarregarModulos === 'function') await apiCarregarModulos();
      await sincronizarProvaComBanco();
      setView('dashboard');
    } catch (err) {
      errGeral.textContent = 'Erro de rede ou comunicação com a API.';
      errGeral.style.display = 'block';
    }
  });
}

function renderLogin() {
  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Entrar</h2>
    <form id="form-login" class="card mt16">
      <div class="field">
        <label for="l-email">E-mail</label>
        <input type="email" id="l-email" required placeholder="voce@email.com">
      </div>
      <div class="field">
        <label for="l-senha">Senha</label>
        <input type="password" id="l-senha" required placeholder="Digite sua senha">
      </div>
      <div class="error-text mb12" id="err-login" style="display:none;"></div>
      <button type="submit" class="btn btn-primary btn-block">Entrar</button>
    </form>
  </section>`;
}

function bindLogin() {
  document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('l-email').value.trim();
    const senha = document.getElementById('l-senha').value;
    const senhaHash = await hashTexto(senha);
    const err = document.getElementById('err-login');

    try {
      const res = await fetch(`${window.API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senhaHash })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const usuarioFormatado = {
          ...data.usuario,
          id: data.usuario.id || data.usuario.usuario_id
        };

        window.state.usuario = usuarioFormatado;
        window.state.tentativas = [];
        window.state.credencial = null;
        localStorage.setItem('rs_usuario', JSON.stringify(usuarioFormatado));

        if (typeof apiCarregarModulos === 'function') await apiCarregarModulos();
        if (typeof apiCarregarProgresso === 'function') await apiCarregarProgresso();
        await sincronizarProvaComBanco();
        setView('dashboard');
      } else {
        err.textContent = data.message || 'Credenciais inválidas.';
        err.style.display = 'block';
      }
    } catch (e) {
      err.textContent = 'Erro ao conectar ao servidor.';
      err.style.display = 'block';
    }
  });
}

function renderDashboard() {
  const u = window.state.usuario;
  const nomeExibicao = u.nome_completo || u.nomeCompleto || 'Condutor';
  const veiculoExibicao = (u.tipo_veiculo || u.tipoVeiculo || '').replace('_', ' ');
  const totalModulos = window.MODULOS.length;
  const concluidos = window.state.modulosConcluidos.length;
  const segTotal = segundosTotaisValidados();
  const segMin = horasMinDemo();
  const pctHoras = segMin > 0 ? Math.min(100, Math.round((segTotal / segMin) * 100)) : 0;
  const pctModulos = totalModulos > 0 ? Math.round((concluidos / totalModulos) * 100) : 0;

  const jaFezProva = usuarioJaFoiAprovadoNaProva();
  const provaLiberada = cursoEstaConcluidoParaProva();

  let statusProva = '🔒 Bloqueada (conclua o curso)';
  if (jaFezProva) statusProva = '✅ Prova Concluída';
  else if (provaLiberada) statusProva = '🔓 Liberada';

  let statusCredencial = 'Não iniciada';
  if (window.state.credencial && jaFezProva) statusCredencial = '🟢 Emitida';
  else if (jaFezProva) statusCredencial = 'Aguardando emissão';
  else if (provaLiberada) statusCredencial = 'Prova liberada';

  const maxTent = (window.state.config && window.state.config.tentativasMax) || 3;

  return `
  <section class="section wrap">
    <h2 style="font-size:26px;">Olá, ${escapeHTML(nomeExibicao.split(' ')[0])}!</h2>
    <p class="muted mt8">${escapeHTML(veiculoExibicao)} · ${escapeHTML(u.municipio || '')}/${escapeHTML(u.estado || '')}</p>

    <div class="grid grid-2 mt24">
      <div class="card">
        <div class="flex-between mb8"><span class="small muted">Progresso do curso</span><span class="mono small">${concluidos}/${totalModulos} módulos</span></div>
        <div class="bar"><div class="bar-fill" style="width:${pctModulos}%"></div></div>
      </div>
      <div class="card">
        <div class="flex-between mb8"><span class="small muted">Carga horária</span><span class="mono small">${formatarSegundos(segTotal)} /${formatarSegundos(segMin)}</span></div>
        <div class="bar"><div class="bar-fill" style="width:${pctHoras}%"></div></div>
      </div>
    </div>

    <div class="grid grid-3 mt16">
      <div class="card center">
        <div class="small muted mb8">Status da Prova</div>
        <div style="font-weight:700;">${statusProva}</div>
      </div>
      <div class="card center">
        <div class="small muted mb8">Credencial</div>
        <div style="font-weight:700;">${statusCredencial}</div>
      </div>
      <div class="card center">
        <div class="small muted mb8">Tentativas</div>
        <div style="font-weight:700;">${jaFezProva ? 'Aprovado' : `${window.state.tentativas.length}/${maxTent}`}</div>
      </div>
    </div>

    <div class="grid grid-2 mt24">
      <button class="btn btn-secondary btn-block" data-nav="curso">📘 ${jaFezProva ? 'Rever módulos do curso' : 'Continuar curso'}</button>
      <button class="btn ${jaFezProva ? 'btn-primary' : (provaLiberada ? 'btn-primary' : 'btn-secondary')} btn-block" data-nav="${jaFezProva ? 'credencial' : 'prova'}">
        ${jaFezProva ? '🪪 Ver credencial emitida' : (provaLiberada ? '📝 Fazer prova final' : '🔒 Prova (conclua o curso)')}
      </button>
      <button class="btn btn-secondary btn-block" data-nav="duvida">🤖 Tire sua dúvida com IA</button>
      <button class="btn btn-secondary btn-block" data-nav="legislacao">📚 Ver legislação</button>
      <a href="${escapeHTML(APOSTILA_COMPLETA_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-block">
          📄 Apostila (PDF) ↗
      </a>
    </div>
  </section>`;
}

function bindDashboard() {}

function renderCurso() {
  const totalModulos = window.MODULOS.length;
  const linhas = window.MODULOS.map(m => {
    const seg = window.state.progresso[m.id] || 0;
    const feito = window.state.modulosConcluidos.includes(m.id);
    const emAndamento = !feito && seg > 0;
    const classe = feito ? 'done' : (emAndamento ? 'current' : '');
    const duracao = m.duracao || m.duracao_segundos || 600;
    const pct = duracao > 0 ? Math.min(100, Math.round((seg / duracao) * 100)) : 0;
    return `
    <div class="stop ${classe}">
      <div class="card ${emAndamento ? 'card-raised' : ''}">
        <div class="flex-between">
          <div>
            <div class="mono small muted">Módulo ${m.ordem}${feito ? ' · concluído' : ''}</div>
            <h3 style="font-size:16px;margin-top:3px;">${escapeHTML(m.titulo || '')}</h3>
            <p class="small muted mt8">${escapeHTML(m.resumo || '')}</p>
          </div>
          <button class="btn ${feito ? 'btn-secondary' : 'btn-primary'} btn-sm" data-abrir-modulo="${m.id}">${feito ? 'Rever' : (emAndamento ? 'Continuar' : 'Iniciar')}</button>
        </div>
        ${!feito ? `<div class="bar mt12"><div class="bar-fill" style="width:${pct}%"></div></div>` : ''}
      </div>
    </div>`;
  }).join('');

  return `
  <section class="section wrap-narrow">
    <div class="flex-between" style="flex-wrap:wrap;gap:12px;">
      <div>
        <h2 style="font-size:26px;">Formação para Condutores</h2>
        <p class="muted mt8">${totalModulos} módulos. O tempo só é contabilizado quando o vídeo é concluído sem sair da tela.</p>
      </div>
      <a href="${escapeHTML(APOSTILA_COMPLETA_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
        📄 Apostila Completa (PDF) ↗
      </a>
    </div>
    <div class="route mt24">${linhas}</div>
  </section>`;
}

function bindCurso() {
  document.querySelectorAll('[data-abrir-modulo]').forEach(el => {
    el.addEventListener('click', () => {
      window.state.cursoModuloSelecionado = el.getAttribute('data-abrir-modulo');
      setView('aula');
    });
  });
}

function iniciarAula(moduloId) {
  destruirYtPlayer();
  const modulo = window.MODULOS.find(m => String(m.id) === String(moduloId));
  if (!modulo) return;

  const total = modulo.duracao || modulo.duracao_segundos || 600;
  const jaValidado = window.state.progresso[modulo.id] || 0;

  window.state.aulaAtiva = {
    moduloId: modulo.id,
    videoIndex: 0,
    videosConcluidos: [],
    saiuDaTela: false,
    segundos: jaValidado,
    total,
    rodando: false,
    checkpointMostrado: jaValidado >= Math.floor(total / 2),
    checkpointRespondido: jaValidado >= Math.floor(total / 2),
    ultimaAtividade: Date.now(),
    intervalId: null,
  };
}

function pararAula() {
  destruirYtPlayer();
  pausarContagem();
}

function marcarAtividade() {
  if (window.state.aulaAtiva) window.state.aulaAtiva.ultimaAtividade = Date.now();
}

function getYoutubeIdFromVideo(video) {
  if (!video) return null;
  if (video.youtube_id) {
    const clean = String(video.youtube_id).trim();
    return /^[A-Za-z0-9_-]{6,20}$/.test(clean) ? clean : null;
  }
  const embed = String(video.embed_url || '');
  const match = embed.match(/\/embed\/([A-Za-z0-9_-]{6,20})/);
  return match ? match[1] : null;
}

function obterMateriaisModulo(modulo) {
  const c = modulo && modulo.conteudo && !Array.isArray(modulo.conteudo) ? modulo.conteudo : {};
  const lista = [
    {
      titulo: 'Apostila Completa do Curso (PDF)',
      url: APOSTILA_COMPLETA_URL
    }
  ];

  if (Array.isArray(c.materiais)) {
    c.materiais.forEach((item, i) => {
      if (typeof item === 'string' && item.trim()) {
        lista.push({ titulo: `Material ${i + 1}`, url: item.trim() });
      } else if (item && typeof item === 'object' && item.url) {
        lista.push({ titulo: item.titulo || `Material ${i + 1}`, url: String(item.url).trim() });
      }
    });
  }

  const urlUnica = c.material_url || c.material || (modulo && modulo.material_url) || '';
  if (typeof urlUnica === 'string' && urlUnica.trim()) {
    lista.push({
      titulo: c.material_titulo || 'Material complementar do módulo',
      url: urlUnica.trim()
    });
  }

  return lista;
}

function renderBotoesMaterialHTML(modulo) {
  const materiais = obterMateriaisModulo(modulo);
  if (materiais.length === 0) return '';

  const links = materiais.map(m => {
    const segura = /^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(m.url) ? m.url : '#';
    return `
      <a href="${escapeHTML(segura)}"
         target="_blank"
         rel="noopener noreferrer"
         class="btn btn-secondary btn-sm">
        📄 ${escapeHTML(m.titulo)} ↗
      </a>`;
  }).join('');

  return `
    <div class="mt12 mb8 flex gap8" style="flex-wrap:wrap;">
      ${links}
    </div>`;
}

function montarPlayerYoutube(videoId) {
  if (!videoId || ytVideoIdMontado === videoId) return;
  const host = document.getElementById('yt-player-host');
  if (!host) return;

  ytVideoIdMontado = videoId;

  if (window.YT && typeof window.YT.Player === 'function') {
    const origin = window.location.origin && window.location.origin.startsWith('http')
      ? window.location.origin
      : undefined;

    ytPlayerInstance = new window.YT.Player('yt-player-host', {
      videoId,
      playerVars: {
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        ...(origin ? { origin } : {})
      },
      events: {
        onStateChange: (event) => {
          const a = window.state.aulaAtiva;
          if (!a || a.segundos >= a.total) return;

          if (event.data === window.YT.PlayerState.PLAYING) {
            if (document.hidden || !document.hasFocus()) {
              bloquearPorSaidaDeTela();
              return;
            }
            a.saiuDaTela = false;
            a.rodando = true;
            atualizarHUDTempo();
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            pausarContagem();
            atualizarHUDTempo();
          } else if (event.data === window.YT.PlayerState.ENDED) {
            contabilizarVideoConcluido();
          }
        },
        onError: () => {
          pausarContagem();
          atualizarHUDTempo();
        }
      }
    });
  } else {
    host.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?playsinline=1&rel=0"
        title="Vídeo da aula"
        loading="lazy"
        style="width:100%;height:100%;border:0;"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen>
      </iframe>`;
  }
}

function renderBlocoConteudoModulo(modulo, aulaAtiva) {
  const c = modulo.conteudo;
  const materiaisHTML = renderBotoesMaterialHTML(modulo);

  if (c && !Array.isArray(c) && Array.isArray(c.videos) && c.videos.length > 0) {
    const idx = Math.min(Math.max(aulaAtiva.videoIndex || 0, 0), c.videos.length - 1);
    const videoAtual = c.videos[idx];
    const videoId = getYoutubeIdFromVideo(videoAtual);

    const botoesVideos = c.videos.map((v, i) => {
      const ativo = i === idx;
      const tituloVideo = escapeHTML(v.titulo || `Vídeo ${i + 1}`);
      return `
        <button type="button"
          class="btn btn-sm ${ativo ? 'btn-primary' : 'btn-secondary'}"
          data-video-idx="${i}"
          style="text-align:left;">
          ${i + 1}. ${tituloVideo}
        </button>`;
    }).join('');

    const playerHTML = videoId
      ? `
        <div style="position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:8px;overflow:hidden;">
          <div id="yt-player-host" style="width:100%;height:100%;"></div>
        </div>`
      : `<p class="small muted">Vídeo indisponível para este item.</p>`;

    return {
      html: `
        <div class="mb16">
          <div class="small muted mb8">Vídeos deste módulo (${c.videos.length}):</div>
          <div class="flex gap8 mb16" style="flex-wrap:wrap;">${botoesVideos}</div>
          ${playerHTML}
          ${materiaisHTML}
        </div>`,
      videoId
    };
  }

  if (Array.isArray(c)) {
    return {
      html: `
        <div>
          <ul style="margin:0;padding-left:18px;line-height:1.8;">
            ${c.map(item => `<li class="small">${escapeHTML(String(item))}</li>`).join('')}
          </ul>
          ${materiaisHTML}
        </div>`,
      videoId: null
    };
  }

  return {
    html: `
      <div>
        <p class="small muted">Conteúdo em atualização.</p>
        ${materiaisHTML}
      </div>`,
    videoId: null
  };
}

function renderAula() {
  if (!window.state.aulaAtiva || String(window.state.aulaAtiva.moduloId) !== String(window.state.cursoModuloSelecionado)) {
    iniciarAula(window.state.cursoModuloSelecionado);
  }
  const modulo = window.MODULOS.find(m => String(m.id) === String(window.state.cursoModuloSelecionado));
  if (!modulo) {
    return `<section class="section wrap-narrow"><p class="muted">Módulo não encontrado.</p></section>`;
  }
  return `
  <section class="section wrap-narrow">
    <button class="link-btn small" data-nav="curso">← Voltar para Formação</button>
    <h2 style="font-size:24px;margin-top:10px;">Módulo ${modulo.ordem} — ${escapeHTML(modulo.titulo)}</h2>
    <div id="aula-dinamica" class="mt16"></div>
  </section>`;
}

function renderAulaConteudoDinamico() {
  const el = document.getElementById('aula-dinamica');
  if (!el) return;
  const a = window.state.aulaAtiva;
  const modulo = window.MODULOS.find(m => String(m.id) === String(a.moduloId));
  if (!modulo) return;
  const concluido = a.segundos >= a.total;

  if (concluido) {
    destruirYtPlayer();
    pausarContagem();
    el.innerHTML = `
      <div class="card center">
        <div style="font-size:32px;">✅</div>
        <h3 class="mt12" style="font-size:18px;">Módulo concluído</h3>
        <p class="muted small mt8">${formatarSegundos(a.total)} de tempo validado neste módulo.</p>
        <button class="btn btn-primary mt16" data-nav="curso">Voltar para Formação</button>
      </div>`;
    el.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => setView(btn.getAttribute('data-nav')));
    });
    return;
  }

  if (a.checkpointMostrado && !a.checkpointRespondido) {
    destruirYtPlayer();
    pausarContagem();
    const cp = modulo.checkpoint || {};
    const opcoes = Array.isArray(cp.opcoes) ? cp.opcoes : [];
    el.innerHTML = `
      <div class="card">
        <div class="badge badge-warn mb12">Verificação de presença</div>
        <p style="font-weight:600;">${escapeHTML(cp.pergunta || 'Confirme sua participação para continuar.')}</p>
        <div class="mt12" id="cp-opcoes">
          ${opcoes.map((op, i) => `<button class="btn btn-secondary btn-block mb8" data-cp="${i}">${escapeHTML(String(op))}</button>`).join('')}
        </div>
        <div id="cp-feedback" class="small mt8"></div>
      </div>`;
    el.querySelectorAll('[data-cp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.getAttribute('data-cp'), 10);
        const fb = document.getElementById('cp-feedback');
        if (i === cp.corretaIndex) {
          fb.innerHTML = '<span style="color:var(--valido);">Correto! Retomando a aula…</span>';
        } else {
          fb.innerHTML = '<span style="color:#ff8b8f;">Incorreto. Retomando a aula…</span>';
        }
        a.checkpointRespondido = true;
        setTimeout(() => {
          renderAulaConteudoDinamico();
        }, 1100);
      });
    });
    return;
  }

  const bloco = renderBlocoConteudoModulo(modulo, a);
  const pct = a.total > 0 ? Math.round((a.segundos / a.total) * 100) : 0;

  if (ytVideoIdMontado !== bloco.videoId || !document.getElementById('contador-tempo-aula')) {
    el.innerHTML = `
      <div class="card">
        <div class="flex-between mb12">
          <span class="badge ${a.saiuDaTela ? 'badge-warn' : (a.rodando ? 'badge-live' : 'badge-off')}" id="badge-status-aula">${a.saiuDaTela ? '⚠ Saiu da tela (não contabiliza)' : (a.rodando ? '● Assistindo na tela (conta ao concluir)' : 'Pausado / Aguardando conclusão')}</span>
          <span class="mono small muted" id="contador-tempo-aula">${formatarSegundos(a.segundos)} / ${formatarSegundos(a.total)}</span>
        </div>
        <div class="bar mb16"><div class="bar-fill" id="barra-progresso-aula" style="width:${pct}%"></div></div>
        ${bloco.html}
        <p class="small muted mt12">O tempo só é contabilizado ao concluir o vídeo sem sair da tela.</p>
      </div>`;

    if (bloco.videoId) {
      montarPlayerYoutube(bloco.videoId);
    }

    el.querySelectorAll('[data-video-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        a.videoIndex = parseInt(btn.getAttribute('data-video-idx'), 10);
        a.saiuDaTela = false;
        pausarContagem();
        destruirYtPlayer();
        renderAulaConteudoDinamico();
      });
    });
  } else {
    atualizarHUDTempo();
  }
}

function bindAula() {
  renderAulaConteudoDinamico();
}

function renderHoras() {
  const segTotal = segundosTotaisValidados();
  const segMin = horasMinDemo();
  const pct = segMin > 0 ? Math.min(100, Math.round((segTotal / segMin) * 100)) : 0;
  const linhas = window.MODULOS.map(m => {
    const seg = window.state.progresso[m.id] || 0;
    const duracao = m.duracao || m.duracao_segundos || 600;
    return `<tr>
      <td>Módulo ${m.ordem} — ${escapeHTML(m.titulo)}</td>
      <td class="mono">${formatarSegundos(seg)} / ${formatarSegundos(duracao)}</td>
      <td>${seg >= duracao ? '<span class="badge badge-live">Concluído</span>' : (seg > 0 ? '<span class="badge badge-warn">Em andamento</span>' : '<span class="badge badge-off">Não iniciado</span>')}</td>
    </tr>`;
  }).join('');

  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Controle de horas</h2>
    <div class="card mb16 mt16">
      <div class="flex-between mb8"><span class="muted small">Horas concluídas</span><span class="mono">${formatarSegundos(segTotal)}</span></div>
      <div class="flex-between mb12"><span class="muted small">Progresso</span><span class="mono">${pct}%</span></div>
      <div class="bar"><div class="bar-fill" style="width:${pct}%"></div></div>
    </div>
    <table class="card" style="padding:6px 10px;">
      <thead><tr><th>Módulo</th><th>Tempo validado</th><th>Status</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table>
  </section>`;
}
function bindHoras() {}

function renderDuvida() {
  const sugestoes = window.KB.slice(0, 6);
  let respostaHTML = '';
  if (window.state.duvidaLoading) {
    respostaHTML = `<div class="card mt16 flex gap12"><div class="spinner"></div><span class="small muted">Buscando na base oficial...</span></div>`;
  } else if (window.state.duvidaResposta) {
    const r = window.state.duvidaResposta;
    respostaHTML = `
      <div class="card mt16">
        <div class="badge ${r.semFonte ? 'badge-warn' : 'badge-live'} mb12">${r.semFonte ? 'Sem fonte precisa' : 'Fonte oficial'}</div>
        <p style="white-space:pre-wrap;line-height:1.7;">${escapeHTML(r.texto)}</p>
      </div>`;
  }

  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Tire sua dúvida</h2>
    <div class="card mt16">
      <textarea id="duvida-input" rows="3" placeholder="Ex.: Posso andar com minha bicicleta elétrica na rua?"></textarea>
      <button class="btn btn-primary mt12" id="btn-perguntar" ${window.state.duvidaLoading ? 'disabled' : ''}>Perguntar</button>
    </div>
    <div class="flex gap8 mt16" style="flex-wrap:wrap;">
      ${sugestoes.map(s => `<button class="pill" style="cursor:pointer;" data-sugestao="${escapeHTML(s.tema)}">${escapeHTML(s.tema)}</button>`).join('')}
    </div>
    ${respostaHTML}
  </section>`;
}

function bindDuvida() {
  document.querySelectorAll('[data-sugestao]').forEach(el => {
    el.addEventListener('click', () => {
      document.getElementById('duvida-input').value = el.getAttribute('data-sugestao');
      enviarDuvida();
    });
  });
  document.getElementById('btn-perguntar').addEventListener('click', enviarDuvida);
}

async function enviarDuvida() {
  const input = document.getElementById('duvida-input');
  const pergunta = input.value.trim();
  if (!pergunta || window.state.duvidaLoading) return;
  window.state.duvidaLoading = true;
  window.state.duvidaResposta = null;
  render();
  const resultado = await perguntarIA(pergunta);
  window.state.duvidaLoading = false;
  window.state.duvidaResposta = resultado;
  render();
}

function renderLegislacao() {
  const linhas = window.KB.map(item => `
    <tr>
      <td style="min-width:170px;"><strong>${escapeHTML(item.tema)}</strong></td>
      <td style="min-width:220px;">${escapeHTML(item.resposta)}</td>
      <td class="mono small">${escapeHTML(item.norma)}<br>${escapeHTML(item.artigo)}</td>
      <td><span class="badge badge-live">vigente</span></td>
      <td class="small"><a href="${escapeHTML(item.fonte)}" target="_blank" rel="noopener" style="color:var(--eletrico);">fonte oficial ↗</a></td>
    </tr>`).join('');
  return `
  <section class="section wrap">
    <h2 style="font-size:26px;">Central de Legislação</h2>
    <div style="overflow-x:auto;" class="mt16">
      <table class="card" style="padding:6px 10px;min-width:760px;">
        <thead><tr><th>Tema</th><th>Resumo</th><th>Norma / artigo</th><th>Status</th><th>Fonte</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table>
    </div>
  </section>`;
}
function bindLegislacao() {}

function renderProva() {
  const totalModulos = window.MODULOS.length;
  const concluidos = window.state.modulosConcluidos.length;
  const segTotal = segundosTotaisValidados();
  const segMin = horasMinDemo();

  const cursoConcluido = cursoEstaConcluidoParaProva();
  const jaFezProva = usuarioJaFoiAprovadoNaProva();

  if (!cursoConcluido && !jaFezProva) {
    return `
    <section class="section wrap-narrow center">
      <div class="card">
        <div style="font-size:38px;">🔒</div>
        <h2 class="mt12" style="font-size:22px;">Prova Bloqueada</h2>
        <p class="muted mt8">Você precisa concluir todos os <strong>${totalModulos} módulos</strong> (${concluidos}/${totalModulos}) e atingir a carga horária mínima (${formatarSegundos(segTotal)} / ${formatarSegundos(segMin)}) antes de realizar a prova.</p>
        <button class="btn btn-primary mt16" data-nav="curso">Ir para a Formação</button>
      </div>
    </section>`;
  }

  if (jaFezProva) {
    const ultimaAprovada = [...window.state.tentativas].reverse().find(t => t && t.aprovado);
    const notaTexto = ultimaAprovada && typeof ultimaAprovada.notaPct === 'number'
      ? ` com ${ultimaAprovada.notaPct}% de aproveitamento`
      : '';

    return `
    <section class="section wrap-narrow center">
      <div class="card">
        <div style="font-size:38px;">✅</div>
        <h2 class="mt12" style="font-size:22px;">Prova Concluída</h2>
        <p class="muted mt8">Você já realizou esta avaliação e foi aprovado${escapeHTML(notaTexto)}.</p>
        <button class="btn btn-primary mt16" data-nav="credencial">Ver Minha Credencial</button>
      </div>
    </section>`;
  }

  const questoesSorteadas = obterOuSortearQuestoesDaProva();

  const questoesHTML = questoesSorteadas.map((q, idx) => `
    <div class="field">
      <p style="font-weight:600;" class="mb12">Questão ${idx + 1}: ${escapeHTML(q.pergunta)}</p>
      ${q.opcoes.map(op => `
        <label style="display:block;margin-bottom:6px;cursor:pointer;">
          <input type="radio" name="${q.id}" value="${op.valor}"> ${escapeHTML(op.texto)}
        </label>
      `).join('')}
    </div>
    ${idx < questoesSorteadas.length - 1 ? '<div class="divider"></div>' : ''}
  `).join('');

  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Prova Final de Avaliação</h2>
    <p class="muted mt8 mb24">${questoesSorteadas.length} questões sorteadas aleatoriamente do banco (${BANCO_QUESTOES.length} questões cadastradas). Mínimo de ${Math.round(NOTA_MINIMA_APROVACAO * 100)}% para aprovação.</p>

    <form id="form-prova" class="card mt16">
      ${questoesHTML}

      <div class="divider"></div>

      <div class="error-text mb12" id="err-prova" style="display:none;"></div>
      <div id="resultado-prova-parcial" class="card mb12" style="display:none;background:rgba(255,255,255,0.03);"></div>
      <button type="submit" class="btn btn-primary btn-block mt12" id="btn-enviar-prova">Enviar Prova</button>
    </form>
  </section>`;
}

function bindProva() {
  if (!cursoEstaConcluidoParaProva() || usuarioJaFoiAprovadoNaProva()) return;

  const questoesSorteadas = obterOuSortearQuestoesDaProva();
  const form = document.getElementById('form-prova');
  const btn = document.getElementById('btn-enviar-prova');
  const err = document.getElementById('err-prova');
  const boxResultado = document.getElementById('resultado-prova-parcial');

  if (!form || !btn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (err) {
      err.style.display = 'none';
      err.textContent = '';
    }
    if (boxResultado) {
      boxResultado.style.display = 'none';
      boxResultado.innerHTML = '';
    }

    const respostas = {};
    let acertos = 0;

    for (const q of questoesSorteadas) {
      const marcada = form.querySelector(`input[name="${q.id}"]:checked`);
      if (!marcada) {
        if (err) {
          err.textContent = 'Responda todas as questões antes de enviar a prova.';
          err.style.display = 'block';
        }
        return;
      }
      respostas[q.id] = marcada.value;
      if (marcada.value === q.correta) {
        acertos += 1;
      }
    }

    const proporcao = acertos / questoesSorteadas.length;
    const notaPct = Math.round(proporcao * 100);
    const aprovado = proporcao >= NOTA_MINIMA_APROVACAO;

    btn.disabled = true;
    btn.textContent = 'Salvando resultado no banco...';

    await persistirTentativaProvaNoBanco({
      aprovado,
      acertos,
      totalQuestoes: questoesSorteadas.length,
      notaPct,
      questoesIds: questoesSorteadas.map(q => q.id),
      respostas
    });

    if (!aprovado) {
      limparSorteioProvaSessao();
      btn.disabled = false;
      btn.textContent = 'Enviar Prova';

      if (boxResultado) {
        boxResultado.innerHTML = `
          <div style="font-weight:700;color:#ff8b8f;">Reprovado (${acertos}/${questoesSorteadas.length} · ${notaPct}%)</div>
          <p class="small muted mt8">É necessário acertar pelo menos ${Math.round(NOTA_MINIMA_APROVACAO * 100)}%. A tentativa foi registrada no banco.</p>`;
        boxResultado.style.display = 'block';
      }
      return;
    }

    btn.textContent = `Aprovado (${notaPct}%). Emitindo credencial...`;

    let credencialGerada = null;
    if (typeof apiEmitirCredencial === 'function') {
      credencialGerada = await apiEmitirCredencial({
        acertos,
        totalQuestoes: questoesSorteadas.length,
        notaPct,
        questoesIds: questoesSorteadas.map(q => q.id),
        respostas
      });
    }

    limparSorteioProvaSessao();

    if (credencialGerada) {
      setView('credencial');
    } else {
      btn.disabled = false;
      btn.textContent = 'Enviar Prova';
      if (err) {
        err.textContent = 'Aprovado, mas não foi possível emitir a credencial no banco. Tente novamente.';
        err.style.display = 'block';
      }
    }
  });
}

function renderCredencial() {
  const c = window.state.credencial;
  const u = window.state.usuario;
  if (!c) {
    return `
    <section class="section wrap-narrow center">
      <div class="card">
        <h2>Credencial não emitida</h2>
        <p class="muted mt8">Conclua o curso e seja aprovado na prova final para gerar seu documento.</p>
      </div>
    </section>`;
  }
  const nomeExibicao = (u && (u.nome_completo || u.nomeCompleto)) || 'Condutor';
  const cpfExibicao = (u && (u.cpf_mascarado || u.cpfMascarado)) || '***.***.***-**';
  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Minha credencial</h2>
    <div class="credencial mt16">
      <div class="flex-between">
        <div>
          <div class="mono small" style="color:var(--eletrico);">RODASEGURA · CAPACITAÇÃO</div>
          <h3 style="font-size:20px;margin-top:6px;">${escapeHTML(nomeExibicao)}</h3>
        </div>
        <span class="badge badge-live">🟢 VÁLIDA</span>
      </div>
      <div class="grid grid-2 mt24" style="gap:14px;">
        <div><div class="small muted">CPF</div><div class="mono">${escapeHTML(cpfExibicao)}</div></div>
        <div><div class="small muted">Identificador</div><div class="mono">${escapeHTML(c.identificador)}</div></div>
        <div><div class="small muted">Emitida em</div><div>${formatarData(c.emitidaEm)}</div></div>
        <div><div class="small muted">Válida até</div><div>${formatarData(c.validadeAte)}</div></div>
      </div>
      <div class="divider"></div>
      <div class="flex gap16" style="align-items:center;">
        <div class="qr-box" id="qr-credencial"></div>
      </div>
    </div>
  </section>`;
}

function bindCredencial() {
  if (window.state.credencial) {
    const el = document.getElementById('qr-credencial');
    if (el && window.QRCode) {
      el.innerHTML = '';
      const url = window.state.credencial.qrCodeUrl || `${window.location.origin}/?verificar=${encodeURIComponent(window.state.credencial.identificador)}`;
      new QRCode(el, { text: url, width: 120, height: 120, colorDark: '#12161A', colorLight: '#ffffff' });
    }
  }
}

function renderVerificar() {
  const r = window.state.verificarResultado;
  let resultadoHTML = '';
  if (r) {
    if (!r.encontrada) {
      resultadoHTML = `<div class="card mt16 center">❌ Credencial não encontrada.</div>`;
    } else {
      const c = r.credencial;
      resultadoHTML = `
      <div class="card mt16">
        <div style="font-size:15px;font-weight:700;">🟢 CREDENCIAL VÁLIDA</div>
        <div class="divider"></div>
        <div class="small muted">Titular</div><div>${escapeHTML(c.nome || 'Condutor')}</div>
        <div class="small muted mt8">Identificador</div><div class="mono">${escapeHTML(c.identificador)}</div>
      </div>`;
    }
  }
  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Verificar credencial</h2>
    <div class="card mt16">
      <div class="field">
        <label for="v-id">Identificador</label>
        <input type="text" id="v-id" placeholder="Ex.: RS-AB12CD34" value="${escapeHTML(window.state.verificarBusca || '')}">
      </div>
      <button class="btn btn-primary" id="btn-verificar">Verificar</button>
    </div>
    ${resultadoHTML}
  </section>`;
}

function bindVerificar() {
  document.getElementById('btn-verificar').addEventListener('click', async () => {
    const id = document.getElementById('v-id').value;
    window.state.verificarBusca = id;
    window.state.verificarResultado = await apiVerificarCredencial(id);
    render();
  });
}

function renderAdmin() {
  return `<section class="section wrap-narrow"><h2>Painel Administrativo</h2><p class="muted">Em desenvolvimento.</p></section>`;
}
function bindAdmin() {}