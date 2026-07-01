const logBox = document.getElementById('feedback-log');

function validarResposta(escolheuA) {
  logBox.classList.remove('hidden');
  if (escolheuA) {
    logBox.className = "text-xs font-bold mt-3 p-3 rounded bg-green-950/40 border border-green-500 text-green-400 text-left";
    logBox.innerHTML = "🎯 EXCELENTE! Você pegou a teoria. Como r_crit é maior que o raio atual, adicionar isolante faz a resistência TOTAL cair (acompanhe a descida do gráfico). Isso significa que o calor flui e escapa mais fácil, resfriando o fio!";
  } else {
    logBox.className = "text-xs font-bold mt-3 p-3 rounded bg-red-950/40 border border-red-500 text-red-400 text-left";
    logBox.innerHTML = "❌ FALHA CONCEITUAL! Veja no gráfico: a linha desce até atingir o ponto mínimo (o fundo do vale). Adicionar isolante nessa zona diminui a resistência total, logo o fluxo de calor AUMENTA! Tente novamente.";
  }
  if (typeof atualizarBotaoAvancar === 'function') atualizarBotaoAvancar(escolheuA);
}
