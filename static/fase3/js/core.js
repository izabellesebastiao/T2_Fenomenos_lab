// ── Constantes físicas ────────────────────────────────────
const T_INF = 20;   // °C — temperatura do refrigerante/ambiente
const T_MAX = 500;  // °C — limite operacional seguro no centro

const MATERIAIS = {
  cobre: { nome: 'Cobre', k: 400 },
  aluminio: { nome: 'Alumínio', k: 200 },
  ceramica: { nome: 'Cerâmica', k: 16 },
};

// ── Elementos ──────────────────────────────────────────────
const inPotencia = document.getElementById('input-potencia');
const inMaterial = document.getElementById('input-material');
const inH = document.getElementById('input-h');
const inRaio = document.getElementById('input-raio');

const btnPotMenos = document.getElementById('btn-pot-menos');
const btnPotMais = document.getElementById('btn-pot-mais');
const btnHMenos = document.getElementById('btn-h-menos');
const btnHMais = document.getElementById('btn-h-mais');
const btnRaioMenos = document.getElementById('btn-raio-menos');
const btnRaioMais = document.getElementById('btn-raio-mais');

const dispPotencia = document.getElementById('display-potencia');
const dispH = document.getElementById('display-h');
const dispRaio = document.getElementById('display-raio');

const telPotencia = document.getElementById('telemetria-potencia');
const telMaterial = document.getElementById('telemetria-material');
const telTempCentral = document.getElementById('telemetria-temp-central');
const telTempMaxima = document.getElementById('telemetria-temp-maxima');
const telFluxo = document.getElementById('telemetria-fluxo');
const painelStatus = document.getElementById('painel-status');
const logBox = document.getElementById('feedback-log');

const tempCtx = document.getElementById('tempChart');
const potenciaCtx = document.getElementById('potenciaChart');
let tempChart = null;
let potenciaChart = null;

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
          title: { display: true, text: 'Distância ao centro (r)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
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

  if (potenciaChart) { potenciaChart.destroy(); }
  potenciaChart = new Chart(potenciaCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Temperatura central',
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
          title: { display: true, text: 'Potência do reator (kW)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
        y: {
          title: { display: true, text: 'Temperatura central (°C)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
      },
    },
  });
}

// ── Modelo físico ──────────────────────────────────────────
// Esfera sólida com geração volumétrica uniforme q''', resfriada por convecção:
// T_s = T_inf + q'''*R/(3h)  ;  T(r) = T_s + (q'''/(6k))*(R² − r²)
function calcularNucleo(potenciaKw, k, h, raioM) {
  const volume = (4 / 3) * Math.PI * Math.pow(raioM, 3);
  const qVol = (potenciaKw * 1000) / volume; // W/m³

  const tSuperficie = T_INF + (qVol * raioM) / (3 * h);
  const tCentro = tSuperficie + (qVol * raioM * raioM) / (6 * k);

  return { qVol, tSuperficie, tCentro };
}

function calcularCenario() {
  const potenciaKw = parseFloat(inPotencia.value);
  const materialKey = inMaterial.value;
  const material = MATERIAIS[materialKey];
  const h = parseFloat(inH.value);
  const raioCm = parseFloat(inRaio.value);
  const raioM = raioCm / 100;

  const { qVol, tSuperficie, tCentro } = calcularNucleo(potenciaKw, material.k, h, raioM);

  return { potenciaKw, material, h, raioCm, raioM, qVol, tSuperficie, tCentro };
}

// ── Atualização da UI ──────────────────────────────────────
function recalcularCenario() {
  const { potenciaKw, material, h, raioCm, tSuperficie, tCentro } = calcularCenario();

  dispPotencia.innerText = `${potenciaKw.toFixed(0)} kW`;
  dispH.innerText = `${h.toFixed(0)} W/m²·K`;
  dispRaio.innerText = `${raioCm.toFixed(0)} cm`;

  telPotencia.innerText = `${potenciaKw.toFixed(0)} kW`;
  telMaterial.innerText = material.nome;
  telTempCentral.innerText = `${tCentro.toFixed(0)} °C`;
  telTempMaxima.innerText = `${T_MAX.toFixed(0)} °C`;
  telFluxo.innerText = `${potenciaKw.toFixed(0)} kW`;

  atualizarPainelStatus(tCentro);
  atualizarGraficoTemperatura(material, h, raioCm, potenciaKw);
  atualizarGraficoPotencia(material, h, raioCm);
}

function atualizarPainelStatus(tCentro) {
  const seguro = tCentro <= T_MAX * 0.85;
  if (tCentro > T_MAX) {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-red-950/40 border-red-500/50 text-red-400";
    painelStatus.innerHTML = `🚨 ALERTA: temperatura central de ${tCentro.toFixed(0)} °C acima do limite (${T_MAX} °C).`;
  } else if (!seguro) {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-yellow-950/40 border-yellow-500/50 text-yellow-400";
    painelStatus.innerHTML = `⚠️ ATENÇÃO: operando próximo do limite térmico (${tCentro.toFixed(0)} °C).`;
  } else {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-green-950/40 border-green-500/50 text-green-400";
    painelStatus.innerHTML = `✅ OPERAÇÃO SEGURA — temperatura central dentro do limite.`;
  }
  if (typeof atualizarBotaoAvancar === 'function') atualizarBotaoAvancar(seguro);
}

function atualizarGraficoTemperatura(material, h, raioCm, potenciaKw) {
  const raioM = raioCm / 100;
  const { qVol, tSuperficie } = calcularNucleo(potenciaKw, material.k, h, raioM);

  const labels = [];
  const dados = [];
  const passos = 10;
  for (let i = 0; i <= passos; i++) {
    const r = (raioM * i) / passos;
    const T = tSuperficie + (qVol / (6 * material.k)) * (raioM * raioM - r * r);
    labels.push((r * 100).toFixed(1));
    dados.push(T);
  }

  tempChart.data.labels = labels;
  tempChart.data.datasets[0].data = dados;
  tempChart.update();
}

function atualizarGraficoPotencia(material, h, raioCm) {
  const raioM = raioCm / 100;
  const labels = [];
  const dados = [];

  for (let pKw = 20; pKw <= 150; pKw += 5) {
    const { tCentro } = calcularNucleo(pKw, material.k, h, raioM);
    labels.push(pKw.toFixed(0));
    dados.push(tCentro);
  }

  potenciaChart.data.labels = labels;
  potenciaChart.data.datasets[0].data = dados;
  potenciaChart.update();
}

// ── Feedback contextual ─────────────────────────────────────
function atualizarFeedback() {
  const { tCentro } = calcularCenario();

  if (tCentro > T_MAX) {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-red-950/40 border-red-500 text-red-400";
    logBox.innerHTML = "🚨 SOBREAQUECIMENTO<br><br>A geração interna supera a capacidade de remoção de calor.<br>A temperatura central ultrapassou o limite operacional.";
  } else if (tCentro > T_MAX * 0.85) {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-yellow-950/40 border-yellow-500 text-yellow-400";
    logBox.innerHTML = "⚠️ ATENÇÃO<br><br>O sistema funciona, porém opera próximo do limite térmico.<br>Considere aumentar o resfriamento.";
  } else {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-green-950/40 border-green-500 text-green-400";
    logBox.innerHTML = `✅ NÚCLEO ESTABILIZADO<br><br>A condutividade do material e o sistema de resfriamento permitem remover o calor gerado internamente.<br>Temperatura central: ${tCentro.toFixed(0)} °C, dentro do limite.`;
  }
}

function recalcularTudo() {
  recalcularCenario();
  atualizarFeedback();
}

// ── Eventos ──────────────────────────────────────────────────
inPotencia.addEventListener('input', recalcularTudo);
inMaterial.addEventListener('change', recalcularTudo);
inH.addEventListener('input', recalcularTudo);
inRaio.addEventListener('input', recalcularTudo);

btnPotMenos.addEventListener('click', () => {
  inPotencia.value = Math.max(parseFloat(inPotencia.min), parseFloat(inPotencia.value) - 5);
  recalcularTudo();
});
btnPotMais.addEventListener('click', () => {
  inPotencia.value = Math.min(parseFloat(inPotencia.max), parseFloat(inPotencia.value) + 5);
  recalcularTudo();
});

btnHMenos.addEventListener('click', () => {
  inH.value = Math.max(parseFloat(inH.min), parseFloat(inH.value) - 100);
  recalcularTudo();
});
btnHMais.addEventListener('click', () => {
  inH.value = Math.min(parseFloat(inH.max), parseFloat(inH.value) + 100);
  recalcularTudo();
});

btnRaioMenos.addEventListener('click', () => {
  inRaio.value = Math.max(parseFloat(inRaio.min), parseFloat(inRaio.value) - 1);
  recalcularTudo();
});
btnRaioMais.addEventListener('click', () => {
  inRaio.value = Math.min(parseFloat(inRaio.max), parseFloat(inRaio.value) + 1);
  recalcularTudo();
});
