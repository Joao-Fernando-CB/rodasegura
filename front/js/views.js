// js/views.js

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
  const jaFezProva = !!window.state.credencial || window.state.tentativas.some(t => t.aprovado);
  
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
      <span class="pill mono">${(window.state.usuario.nome_completo || window.state.usuario.nomeCompleto || '').split(' ')[0]}</span>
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
  window.state.usuario = null;
  window.state.credencial = null;
  window.state.progresso = {};
  window.state.modulosConcluidos = [];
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
      localStorage.setItem('rs_usuario', JSON.stringify(window.state.usuario));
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
        // Padroniza a propriedade id caso a API retorne usuario_id ou vice-versa
        const usuarioFormatado = {
          ...data.usuario,
          id: data.usuario.id || data.usuario.usuario_id
        };
        
        window.state.usuario = usuarioFormatado;
        localStorage.setItem('rs_usuario', JSON.stringify(usuarioFormatado));
        
        // Carrega o progresso existente no SQLite
        await apiCarregarProgresso();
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
  const pctHoras = Math.min(100, Math.round((segTotal / segMin) * 100));
  const pctModulos = Math.round((concluidos / totalModulos) * 100);
  
  // Trava de verificação se a prova já foi realizada
  const jaFezProva = !!window.state.credencial || window.state.tentativas.some(t => t.aprovado);
  const provaLiberada = concluidos >= totalModulos && segTotal >= segMin;

  let statusProva = '🔒 Bloqueada';
  if (jaFezProva) statusProva = '✅ Prova Concluída';
  else if (provaLiberada) statusProva = '🔓 Liberada';

  let statusCredencial = 'Não iniciada';
  if (window.state.credencial) statusCredencial = '🟢 Emitida';
  else if (jaFezProva) statusCredencial = 'Aguardando emissão';
  else if (provaLiberada) statusCredencial = 'Prova liberada';

  return `
  <section class="section wrap">
    <h2 style="font-size:26px;">Olá, ${nomeExibicao.split(' ')[0]}!</h2>
    <p class="muted mt8">${veiculoExibicao} · ${u.municipio}/${u.estado}</p>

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
        <div style="font-weight:700;">${jaFezProva ? '1/1 (Aprovado)' : `${window.state.tentativas.length}/${window.state.config.tentativasMax}`}</div>
      </div>
    </div>

    <div class="grid grid-2 mt24">
      <button class="btn btn-secondary btn-block" data-nav="curso">📘 ${jaFezProva ? 'Rever módulos do curso' : 'Continuar curso'}</button>
      <button class="btn ${jaFezProva ? 'btn-primary' : 'btn-secondary'} btn-block" data-nav="${jaFezProva ? 'credencial' : 'prova'}">
        ${jaFezProva ? '🪪 Ver credencial emitida' : '📝 Fazer prova final'}
      </button>
      <button class="btn btn-secondary btn-block" data-nav="duvida">🤖 Tire sua dúvida com IA</button>
      <button class="btn btn-secondary btn-block" data-nav="legislacao">📚 Ver legislação</button>
    </div>
  </section>`;
}

function bindDashboard() {}

function renderCurso() {
  const linhas = window.MODULOS.map(m => {
    const seg = window.state.progresso[m.id] || 0;
    const feito = window.state.modulosConcluidos.includes(m.id);
    const emAndamento = !feito && seg > 0;
    const classe = feito ? 'done' : (emAndamento ? 'current' : '');
    const pct = Math.min(100, Math.round((seg / m.duracao) * 100));
    return `
    <div class="stop ${classe}">
      <div class="card ${emAndamento ? 'card-raised' : ''}">
        <div class="flex-between">
          <div>
            <div class="mono small muted">Módulo ${m.ordem}${feito ? ' · concluído' : ''}</div>
            <h3 style="font-size:16px;margin-top:3px;">${m.titulo}</h3>
            <p class="small muted mt8">${m.resumo}</p>
          </div>
          <button class="btn ${feito ? 'btn-secondary' : 'btn-primary'} btn-sm" data-abrir-modulo="${m.id}">${feito ? 'Rever' : (emAndamento ? 'Continuar' : 'Iniciar')}</button>
        </div>
        ${!feito ? `<div class="bar mt12"><div class="bar-fill" style="width:${pct}%"></div></div>` : ''}
      </div>
    </div>`;
  }).join('');

  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Formação para Condutores</h2>
    <p class="muted mt8 mb24">7 módulos. O tempo só é contabilizado enquanto você está acompanhando a aula.</p>
    <div class="route">${linhas}</div>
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
  const modulo = window.MODULOS.find(m => m.id === moduloId);
  const jaValidado = window.state.progresso[moduloId] || 0;
  window.state.aulaAtiva = {
    moduloId,
    segundos: jaValidado,
    total: modulo.duracao,
    rodando: false,
    checkpointMostrado: jaValidado >= Math.floor(modulo.duracao / 2),
    checkpointRespondido: jaValidado >= Math.floor(modulo.duracao / 2),
    ultimaAtividade: Date.now(),
    intervalId: null,
  };
}

function pararAula() {
  if (window.state.aulaAtiva && window.state.aulaAtiva.intervalId) {
    clearInterval(window.state.aulaAtiva.intervalId);
    window.state.aulaAtiva.intervalId = null;
    window.state.aulaAtiva.rodando = false;
  }
}

function marcarAtividade() {
  if (window.state.aulaAtiva) window.state.aulaAtiva.ultimaAtividade = Date.now();
}

function tickAula() {
  const a = window.state.aulaAtiva;
  if (!a || !a.rodando) return;
  const modulo = window.MODULOS.find(m => m.id === a.moduloId);
  const checkpointAos = Math.floor(modulo.duracao / 2);

  const ativo = document.hasFocus() && !document.hidden && (Date.now() - a.ultimaAtividade < 12000);
  if (ativo) {
    a.segundos = Math.min(a.total, a.segundos + 1);
    apiSalvarProgresso(a.moduloId, a.segundos, a.segundos >= a.total);
  }

  window.state.progresso[a.moduloId] = a.segundos;
  if (a.segundos >= checkpointAos && !a.checkpointMostrado) {
    a.checkpointMostrado = true;
    a.rodando = false;
    clearInterval(a.intervalId); a.intervalId = null;
  }
  if (a.segundos >= a.total) {
    clearInterval(a.intervalId); a.intervalId = null;
    a.rodando = false;
    if (!window.state.modulosConcluidos.includes(a.moduloId)) {
      window.state.modulosConcluidos.push(a.moduloId);
    }
  }
  renderAulaConteudoDinamico();
}

function renderAula() {
  if (!window.state.aulaAtiva || window.state.aulaAtiva.moduloId !== window.state.cursoModuloSelecionado) {
    iniciarAula(window.state.cursoModuloSelecionado);
  }
  const modulo = window.MODULOS.find(m => m.id === window.state.cursoModuloSelecionado);
  return `
  <section class="section wrap-narrow">
    <button class="link-btn small" data-nav="curso">← Voltar para Formação</button>
    <h2 style="font-size:24px;margin-top:10px;">Módulo ${modulo.ordem} — ${modulo.titulo}</h2>
    <div id="aula-dinamica" class="mt16"></div>
  </section>`;
}

function renderAulaConteudoDinamico() {
  const el = document.getElementById('aula-dinamica');
  if (!el) return;
  const a = window.state.aulaAtiva;
  const modulo = window.MODULOS.find(m => m.id === a.moduloId);
  const concluido = a.segundos >= a.total;

  if (concluido) {
    el.innerHTML = `
      <div class="card center">
        <div style="font-size:32px;">✅</div>
        <h3 class="mt12" style="font-size:18px;">Módulo concluído</h3>
        <p class="muted small mt8">${formatarSegundos(a.total)} de tempo validado neste módulo.</p>
        <button class="btn btn-primary mt16" data-nav="curso">Voltar para Formação</button>
      </div>`;
    return;
  }

  if (a.checkpointMostrado && !a.checkpointRespondido) {
    const cp = modulo.checkpoint;
    el.innerHTML = `
      <div class="card">
        <div class="badge badge-warn mb12">Verificação de presença</div>
        <p style="font-weight:600;">${cp.pergunta}</p>
        <div class="mt12" id="cp-opcoes">
          ${cp.opcoes.map((op, i) => `<button class="btn btn-secondary btn-block mb8" data-cp="${i}">${op}</button>`).join('')}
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
          a.rodando = true;
          a.intervalId = setInterval(tickAula, 1000);
          renderAulaConteudoDinamico();
        }, 1100);
      });
    });
    return;
  }

  const pct = Math.round((a.segundos / a.total) * 100);
  el.innerHTML = `
    <div class="card">
      <div class="flex-between mb12">
        <span class="badge ${a.rodando ? 'badge-live' : 'badge-off'}">${a.rodando ? '● Contabilizando tempo' : 'Pausado'}</span>
        <span class="mono small muted">${formatarSegundos(a.segundos)} / ${formatarSegundos(a.total)}</span>
      </div>
      <div class="bar mb16"><div class="bar-fill" style="width:${pct}%"></div></div>
      <ul style="margin:0;padding-left:18px;line-height:1.8;">
        ${modulo.conteudo.map(c => `<li class="small">${c}</li>`).join('')}
      </ul>
      <div class="flex gap12 mt16">
        <button class="btn ${a.rodando ? 'btn-ghost' : 'btn-primary'}" id="btn-toggle-aula">${a.rodando ? 'Pausar' : 'Iniciar / Continuar'}</button>
      </div>
    </div>`;
  document.getElementById('btn-toggle-aula').addEventListener('click', () => {
    a.ultimaAtividade = Date.now();
    if (a.rodando) {
      a.rodando = false;
      clearInterval(a.intervalId); a.intervalId = null;
    } else {
      a.rodando = true;
      document.addEventListener('mousemove', marcarAtividade);
      document.addEventListener('keydown', marcarAtividade);
      a.intervalId = setInterval(tickAula, 1000);
    }
    renderAulaConteudoDinamico();
  });
}
function bindAula() { renderAulaConteudoDinamico(); }

function renderHoras() {
  const segTotal = segundosTotaisValidados();
  const segMin = horasMinDemo();
  const pct = Math.min(100, Math.round((segTotal / segMin) * 100));
  const linhas = window.MODULOS.map(m => {
    const seg = window.state.progresso[m.id] || 0;
    return `<tr>
      <td>Módulo ${m.ordem} — ${m.titulo}</td>
      <td class="mono">${formatarSegundos(seg)} / ${formatarSegundos(m.duracao)}</td>
      <td>${seg >= m.duracao ? '<span class="badge badge-live">Concluído</span>' : (seg > 0 ? '<span class="badge badge-warn">Em andamento</span>' : '<span class="badge badge-off">Não iniciado</span>')}</td>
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
      ${sugestoes.map(s => `<button class="pill" style="cursor:pointer;" data-sugestao="${s.tema.replace(/"/g, '&quot;')}">${s.tema}</button>`).join('')}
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
      <td style="min-width:170px;"><strong>${item.tema}</strong></td>
      <td style="min-width:220px;">${item.resposta}</td>
      <td class="mono small">${item.norma}<br>${item.artigo}</td>
      <td><span class="badge badge-live">vigente</span></td>
      <td class="small"><a href="${item.fonte}" target="_blank" rel="noopener" style="color:var(--eletrico);">fonte oficial ↗</a></td>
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

// js/views.js

// Substitua renderProva e bindProva em js/views.js por esta versão com trava:

function renderProva() {
  const totalModulos = window.MODULOS.length;
  const concluidos = window.state.modulosConcluidos.length;
  const segTotal = segundosTotaisValidados();
  const segMin = horasMinDemo();
  
  const provaLiberada = concluidos >= totalModulos && segTotal >= segMin;
  const jaFezProva = !!window.state.credencial || window.state.tentativas.some(t => t.aprovado);

  // SE JÁ FEZ A PROVA: Exibe aviso de bloqueio e botão direto para ver a credencial
  if (jaFezProva) {
    return `
    <section class="section wrap-narrow center">
      <div class="card">
        <div style="font-size:38px;">✅</div>
        <h2 class="mt12" style="font-size:22px;">Prova Concluída</h2>
        <p class="muted mt8">Você já realizou esta avaliação e foi aprovado. Não é possível refazer a prova.</p>
        <button class="btn btn-primary mt16" data-nav="credencial">Ver Minha Credencial</button>
      </div>
    </section>`;
  }

  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Prova Final de Avaliação</h2>
    <p class="muted mt8 mb24">Avaliação de conhecimentos sobre legislação, sinalização e direção defensiva para veículos elétricos leves.</p>
    
    <div class="card mt16">
      ${!provaLiberada ? `
        <div class="badge badge-warn mb12">Modo de Avaliação / Demonstração</div>
        <p class="small muted mb16">Para a emissão oficial, é necessário concluir os ${totalModulos} módulos e a carga horária mínima.</p>
      ` : ''}
      
      <div class="field">
        <p style="font-weight:600;" class="mb12">Questão 1: Qual a velocidade máxima permitida para uma bicicleta elétrica equiparada circular em vias públicas?</p>
        <label><input type="radio" name="p1" value="a"> a) 50 km/h</label><br>
        <label><input type="radio" name="p1" value="b" checked> b) 32 km/h</label><br>
        <label><input type="radio" name="p1" value="c"> c) Sem limite de velocidade</label>
      </div>

      <div class="divider"></div>

      <div class="error-text mb12" id="err-prova" style="display:none;"></div>
      <button class="btn btn-primary btn-block mt16" id="btn-iniciar-prova">Concluir Prova e Emitir Credencial</button>
    </div>
  </section>`;
}

function bindProva() {
  const btn = document.getElementById('btn-iniciar-prova');
  if (btn) {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'Processando e registrando credencial no banco...';
      
      const credencialGerada = await apiEmitirCredencial();
      
      if (credencialGerada) {
        window.state.tentativas.push({ aprovado: true, data: new Date() });
        setView('credencial');
      } else {
        btn.disabled = false;
        btn.textContent = 'Concluir Prova e Emitir Credencial';
        const err = document.getElementById('err-prova');
        if (err) {
          err.textContent = 'Não foi possível registrar a prova. Tente novamente.';
          err.style.display = 'block';
        }
      }
    });
  }
}

function renderCredencial() {
  const c = window.state.credencial;
  const u = window.state.usuario;
  if (!c) {
    return `
    <section class="section wrap-narrow center">
      <div class="card">
        <h2>Credencial não emitida</h2>
        <p class="muted mt8">Conclua a prova final para gerar seu documento.</p>
      </div>
    </section>`;
  }
  const nomeExibicao = u.nome_completo || u.nomeCompleto || 'Condutor';
  const cpfExibicao = u.cpf_mascarado || u.cpfMascarado || '***.***.***-**';
  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Minha credencial</h2>
    <div class="credencial mt16">
      <div class="flex-between">
        <div>
          <div class="mono small" style="color:var(--eletrico);">RODASEGURA · CAPACITAÇÃO</div>
          <h3 style="font-size:20px;margin-top:6px;">${nomeExibicao}</h3>
        </div>
        <span class="badge badge-live">🟢 VÁLIDA</span>
      </div>
      <div class="grid grid-2 mt24" style="gap:14px;">
        <div><div class="small muted">CPF</div><div class="mono">${cpfExibicao}</div></div>
        <div><div class="small muted">Identificador</div><div class="mono">${c.identificador}</div></div>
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
      const url = window.state.credencial.qrCodeUrl || `${window.location.origin}/api/verificar/${window.state.credencial.identificador}`;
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
        <div style="font-size:15px;font-weight:700;">🟢 CREDECIAL VÁLIDA</div>
        <div class="divider"></div>
        <div class="small muted">Titular</div><div>${c.nome || 'Condutor'}</div>
        <div class="small muted mt8">Identificador</div><div class="mono">${c.identificador}</div>
      </div>`;
    }
  }
  return `
  <section class="section wrap-narrow">
    <h2 style="font-size:26px;">Verificar credencial</h2>
    <div class="card mt16">
      <div class="field">
        <label for="v-id">Identificador</label>
        <input type="text" id="v-id" placeholder="Ex.: RS-AB12CD34" value="${window.state.verificarBusca || ''}">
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