// js/helpers.js

function cpfLimpo(cpf) { return (cpf || '').replace(/\D/g, ''); }

function validarCPF(cpfRaw) {
  const cpf = cpfLimpo(cpfRaw);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += parseInt(cpf[i], 10) * (10 - i);
  let resto = (soma * 10) % 11; if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf[9], 10)) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += parseInt(cpf[i], 10) * (11 - i);
  resto = (soma * 10) % 11; if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf[10], 10)) return false;
  return true;
}

function mascararCPF(cpfRaw) {
  const cpf = cpfLimpo(cpfRaw);
  if (cpf.length !== 11) return '***.***.***-**';
  return cpf.slice(0, 3) + '.***.***-' + cpf.slice(9, 11);
}

function formatarCPFInput(v) {
  const c = cpfLimpo(v).slice(0, 11);
  let out = c;
  if (c.length > 9) out = c.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  else if (c.length > 6) out = c.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
  else if (c.length > 3) out = c.replace(/(\d{3})(\d{1,3})/, '$1.$2');
  return out;
}

function calcularIdade(dataStr) {
  if (!dataStr) return null;
  const hoje = new Date();
  const nasc = new Date(dataStr + 'T00:00:00');
  if (isNaN(nasc.getTime())) return null;
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade;
}

async function hashTexto(txt) {
  const enc = new TextEncoder().encode(txt);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function formatarData(d) {
  const dt = (d instanceof Date) ? d : new Date(d);
  return dt.toLocaleDateString('pt-BR');
}

function formatarSegundos(total) {
  const m = Math.floor(total / 60), s = Math.floor(total % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function horasMinDemo() { return window.state.config.horasMinimasSegundos; }

function segundosTotaisValidados() {
  return Object.values(window.state.progresso).reduce((a, b) => a + b, 0);
}

function normalizeText(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s]/g, ' ');
}

function retrieveKB(query) {
  const q = normalizeText(query);
  const qWords = q.split(/\s+/).filter(w => w.length > 2);
  const scored = window.KB.map(item => {
    let score = 0;
    item.tags.forEach(tag => {
      const nt = normalizeText(tag);
      if (q.includes(nt)) score += 4;
      else {
        const tagWords = nt.split(/\s+/);
        const hits = tagWords.filter(tw => qWords.includes(tw)).length;
        score += hits;
      }
    });
    const temaWords = normalizeText(item.tema).split(/\s+/);
    score += temaWords.filter(w => qWords.includes(w) && w.length > 3).length * 0.5;
    return { item, score };
  }).filter(s => s.score >= 2).sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(s => s.item);
}

function escapeHTML(s) {
  const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML;
}