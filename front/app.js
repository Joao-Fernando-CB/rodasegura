// app.js

async function init() {
  if (typeof apiCarregarModulos === 'function') {
    await apiCarregarModulos();
  }

  if (window.state.usuario) {
    if (typeof apiCarregarProgresso === 'function') {
      await apiCarregarProgresso();
    }
    setView('dashboard');
  } else {
    setView('landing');
  }
}

init();