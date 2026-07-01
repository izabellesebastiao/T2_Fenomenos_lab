const NEXT_PHASE_PAGE = 'app/fase1.py';

const btnIniciar = document.getElementById('btn-iniciar');
const bootSequence = document.getElementById('boot-sequence');

const BOOT_LINES = [
  'INICIALIZANDO SISTEMAS...',
  'CARREGANDO MÓDULO DE ENGENHARIA...',
  'ACESSANDO FASE 01...',
];

function exibirLinhaBoot(index) {
  if (index >= BOOT_LINES.length) {
    window.parent.postMessage({ type: 'thermo-advance', page: NEXT_PHASE_PAGE }, '*');
    return;
  }
  const p = document.createElement('p');
  p.textContent = BOOT_LINES[index];
  bootSequence.appendChild(p);
  setTimeout(() => exibirLinhaBoot(index + 1), 700);
}

btnIniciar.addEventListener('click', () => {
  btnIniciar.disabled = true;
  btnIniciar.classList.add('opacity-40', 'cursor-not-allowed');
  bootSequence.classList.remove('hidden');
  exibirLinhaBoot(0);
});
