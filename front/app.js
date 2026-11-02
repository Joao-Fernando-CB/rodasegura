// app.js

async function init() {
  if (window.state.usuario) {
    await apiCarregarProgresso();
    setView('dashboard');
  } else {
    setView('landing');
  }
}

init();