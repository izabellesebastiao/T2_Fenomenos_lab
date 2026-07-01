// ── Constantes físicas ────────────────────────────────────
const A = 1.0;           // m² — área da parede
const T_TARGET = 22;     // °C — temperatura interna desejada
const T_BAND = 2;        // °C — faixa segura em torno do alvo
const Q_LIMIT = 250;     // W — limite operacional de fluxo térmico

const ALUMINIO_SHELL_L = 0.003; // m — espessura fixa da camada externa (2ª camada)
const ALUMINIO_SHELL_K = 205;   // W/m·K

const MATERIAIS = {
  aerogel: { nome: 'Aerogel', k: 0.03 },
  ceramica: { nome: 'Fibra cerâmica', k: 0.05 },
  poliuretano: { nome: 'Poliuretano', k: 0.03 },
  aluminio: { nome: 'Alumínio', k: 205 },
};

// ── Elementos ──────────────────────────────────────────────
const inMaterial = document.getElementById('input-material');
const inEspessura = document.getElementById('input-espessura');
const inCamadas = document.getElementById('input-camadas');
const inText = document.getElementById('input-text');

const btnEspMenos = document.getElementById('btn-esp-menos');
const btnEspMais = document.getElementById('btn-esp-mais');
const btnCamadaMenos = document.getElementById('btn-camada-menos');
const btnCamadaMais = document.getElementById('btn-camada-mais');

const dispEspessura = document.getElementById('display-espessura');
const dispCamadas = document.getElementById('display-camadas');
const dispCamadasDesc = document.getElementById('display-camadas-desc');
const dispText = document.getElementById('display-text');

const telMaterial = document.getElementById('telemetria-material');
const telEspessura = document.getElementById('telemetria-espessura');
const telResistencia = document.getElementById('telemetria-resistencia');
const telFluxo = document.getElementById('telemetria-fluxo');
const telTempInterna = document.getElementById('telemetria-temp-interna');
const painelStatus = document.getElementById('painel-status');
const logBox = document.getElementById('feedback-log');

const tempCtx = document.getElementById('tempChart');
const fluxCtx = document.getElementById('fluxChart');
let tempChart = null;
let fluxChart = null;

// ── Inicialização dos gráficos ────────────────────────────
function inicializarGraficos() {
  if (tempChart) { tempChart.destroy(); }
  tempChart = new Chart(tempCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Temperatura',
        data: [],
        borderColor: '#00ffcc',
        backgroundColor: 'rgba(0, 255, 204, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        fill: true,
        tension: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          title: { display: true, text: 'Posição na parede (x)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
        y: {
          title: { display: true, text: 'Temperatura (°C)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
      },
    },
  });

  if (fluxChart) { fluxChart.destroy(); }
  fluxChart = new Chart(fluxCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Fluxo térmico',
        data: [],
        borderColor: '#ffb700',
        backgroundColor: 'rgba(255, 183, 0, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        fill: true,
        tension: 0.1,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          title: { display: true, text: 'Espessura do isolante (mm)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
        y: {
          title: { display: true, text: 'Fluxo de calor (W)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
      },
    },
  });
}

// ── Modelo físico ──────────────────────────────────────────
function resistenciaIsolante(kIsolante, espessuraM) {
  return espessuraM / (kIsolante * A);
}

function resistenciaTotal(kIsolante, espessuraM, numCamadas) {
  let R = resistenciaIsolante(kIsolante, espessuraM);
  if (numCamadas >= 2) {
    R += ALUMINIO_SHELL_L / (ALUMINIO_SHELL_K * A);
  }
  return R;
}

function calcularCenario() {
  const materialKey = inMaterial.value;
  const material = MATERIAIS[materialKey];
  const espessuraMm = parseFloat(inEspessura.value);
  const espessuraM = espessuraMm / 1000;
  const numCamadas = parseInt(inCamadas.value, 10);
  const tExt = parseFloat(inText.value);

  const R = resistenciaTotal(material.k, espessuraM, numCamadas);
  const dT = T_TARGET - tExt;
  // O sinal indica a direção do fluxo (sai no frio, entra no calor);
  // o que importa para a blindagem é a magnitude que ela precisa conter.
  const q = Math.abs(dT) / R;

  return { material, espessuraMm, espessuraM, numCamadas, tExt, R, q };
}

// ── Atualização da UI ──────────────────────────────────────
function recalcularCenario() {
  const { material, espessuraMm, numCamadas, tExt, R, q } = calcularCenario();

  dispEspessura.innerText = `${espessuraMm.toFixed(0)} mm`;
  dispCamadas.innerText = numCamadas === 1 ? '1 camada' : `${numCamadas} camadas`;
  dispCamadasDesc.innerText = numCamadas === 1
    ? 'Isolante (sem blindagem externa)'
    : 'Alumínio + Isolante';
  dispText.innerText = `${tExt.toFixed(0)} °C`;

  // O simulador assume controle ativo da cabine: T_int é mantida no alvo,
  // e o que varia é o fluxo de calor que a blindagem precisa conter para isso.
  telMaterial.innerText = material.nome;
  telEspessura.innerText = `${espessuraMm.toFixed(0)} mm`;
  telResistencia.innerText = `${R.toFixed(R < 1 ? 4 : 2)} K/W`;
  telFluxo.innerText = `${q.toFixed(1)} W`;
  telTempInterna.innerText = `${T_TARGET.toFixed(1)} °C`;

  atualizarPainelStatus(q);
  atualizarGraficoTemperatura(material, espessuraMm, numCamadas, tExt);
  atualizarGraficoFluxo(material, numCamadas, tExt);
}

function atualizarPainelStatus(q) {
  const seguro = q <= Q_LIMIT;
  if (!seguro) {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-red-950/40 border-red-500/50 text-red-400";
    painelStatus.innerHTML = `🚨 ALERTA: fluxo de ${q.toFixed(0)} W acima do limite operacional (${Q_LIMIT} W).`;
  } else {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-green-950/40 border-green-500/50 text-green-400";
    painelStatus.innerHTML = `✅ BLINDAGEM OPERACIONAL — fluxo dentro do limite.`;
  }
  if (typeof atualizarBotaoAvancar === 'function') atualizarBotaoAvancar(seguro);
}

function atualizarGraficoTemperatura(material, espessuraMm, numCamadas, tExt) {
  const labels = [];
  const dados = [];

  if (numCamadas >= 2) {
    // Alumínio (externo) → Isolante (interno)
    const R_al = ALUMINIO_SHELL_L / (ALUMINIO_SHELL_K * A);
    const R_iso = resistenciaIsolante(material.k, espessuraMm / 1000);
    const R_tot = R_al + R_iso;
    const dT = T_TARGET - tExt;
    const q = dT / R_tot;

    const T_meio = tExt + q * R_al;

    labels.push('0 (ext.)', `${(ALUMINIO_SHELL_L * 1000).toFixed(1)}mm`, `${(ALUMINIO_SHELL_L * 1000 + espessuraMm).toFixed(1)}mm (int.)`);
    dados.push(tExt, T_meio, T_TARGET);
  } else {
    const R_iso = resistenciaIsolante(material.k, espessuraMm / 1000);
    const dT = T_TARGET - tExt;
    const q = dT / R_iso;
    labels.push('0 (ext.)', `${espessuraMm.toFixed(0)}mm (int.)`);
    dados.push(tExt, T_TARGET);
  }

  tempChart.data.labels = labels;
  tempChart.data.datasets[0].data = dados;
  tempChart.update();
}

function atualizarGraficoFluxo(material, numCamadas, tExt) {
  const labels = [];
  const dados = [];
  const dT = T_TARGET - tExt;

  for (let espMm = 5; espMm <= 100; espMm += 5) {
    const R = resistenciaTotal(material.k, espMm / 1000, numCamadas);
    const q = Math.abs(dT) / R;
    labels.push(espMm.toFixed(0));
    dados.push(q);
  }

  fluxChart.data.labels = labels;
  fluxChart.data.datasets[0].data = dados;
  fluxChart.update();
}

// ── Feedback contextual ─────────────────────────────────────
function atualizarFeedback() {
  const { material, q } = calcularCenario();

  if (material.k >= 1) {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-red-950/40 border-red-500 text-red-400";
    logBox.innerHTML = "🚨 ALERTA<br><br>O material escolhido possui alta condutividade térmica.<br>A resistência da parede diminuiu.<br>O fluxo de calor aumentou.";
  } else if (q <= Q_LIMIT) {
    const reducao = 100 - (q / Q_LIMIT) * 100;
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-green-950/40 border-green-500 text-green-400";
    logBox.innerHTML = `✅ SISTEMA ESTABILIZADO<br><br>A baixa condutividade do material aumentou a resistência térmica.<br>O fluxo de calor está ${Math.max(0, reducao).toFixed(0)}% abaixo do limite operacional.`;
  } else {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-yellow-950/40 border-yellow-500 text-yellow-400";
    logBox.innerHTML = `⚠️ FLUXO ACIMA DO LIMITE<br><br>O fluxo térmico atual (${q.toFixed(0)} W) ainda excede o limite operacional (${Q_LIMIT} W).<br>Aumente a espessura, troque o material ou adicione uma camada extra.`;
  }
}

function recalcularTudo() {
  recalcularCenario();
  atualizarFeedback();
}

// ── Eventos ──────────────────────────────────────────────────
inMaterial.addEventListener('change', recalcularTudo);
inEspessura.addEventListener('input', recalcularTudo);
inText.addEventListener('input', recalcularTudo);

btnEspMenos.addEventListener('click', () => {
  inEspessura.value = Math.max(parseFloat(inEspessura.min), parseFloat(inEspessura.value) - 5);
  recalcularTudo();
});
btnEspMais.addEventListener('click', () => {
  inEspessura.value = Math.min(parseFloat(inEspessura.max), parseFloat(inEspessura.value) + 5);
  recalcularTudo();
});

btnCamadaMenos.addEventListener('click', () => {
  inCamadas.value = Math.max(parseFloat(inCamadas.min), parseFloat(inCamadas.value) - 1);
  recalcularTudo();
});
btnCamadaMais.addEventListener('click', () => {
  inCamadas.value = Math.min(parseFloat(inCamadas.max), parseFloat(inCamadas.value) + 1);
  recalcularTudo();
});
