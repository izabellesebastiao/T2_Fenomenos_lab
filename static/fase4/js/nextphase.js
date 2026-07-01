// ── Botão "avançar para a próxima fase" ─────────────────────
// Habilitado apenas quando o usuário responde corretamente ao quiz (ver quiz.js).
const NEXT_PHASE_PAGE = 'app/fase5.py';

const btnAvancar = document.getElementById('btn-avancar');

function atualizarBotaoAvancar(seguro) {
  if (!btnAvancar) return;
  btnAvancar.disabled = !seguro;
  btnAvancar.className = seguro
    ? "w-full mt-3 p-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all duration-300 bg-green-950/40 border-green-500 text-green-400 cursor-pointer hover:bg-green-900/40"
    : "w-full mt-3 p-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all duration-300 bg-gray-950 border-gray-800 text-gray-600 cursor-not-allowed";
}

if (btnAvancar) {
  btnAvancar.addEventListener('click', () => {
    if (btnAvancar.disabled) return;
    window.parent.postMessage({ type: 'thermo-advance', page: NEXT_PHASE_PAGE }, '*');
  });
}
