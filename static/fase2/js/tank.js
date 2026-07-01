// ── Constantes físicas ────────────────────────────────────
const R1 = 0.3;          // m — raio interno do tanque
const TANK_LENGTH = 1.0; // m — comprimento (apenas geometria cilíndrica)
const H_CONV = 10;       // W/m²·K — coeficiente de convecção externa

const T_FUEL = -180;       // °C — temperatura do combustível (fixa, regime permanente)
const T_EVAPORACAO = -160; // °C — limite seguro: combustível deve ficar abaixo disso
const Q_LIMIT = 50;        // W — limite operacional de fluxo térmico
const EVAP_POR_WATT = 1 / 50; // kg/h por W de fluxo térmico (proxy linear simples)

const MATERIAIS = {
  aerogel: { nome: 'Aerogel', k: 0.03 },
  poliuretano: { nome: 'Poliuretano', k: 0.04 },
  ceramica: { nome: 'Fibra cerâmica', k: 0.06 },
};

// ── Elementos ──────────────────────────────────────────────
const inMaterial = document.getElementById('input-material');
const inEspessura = document.getElementById('input-espessura');
const inAmbiente = document.getElementById('input-ambiente');

const btnEspMenos = document.getElementById('btn-esp-menos');
const btnEspMais = document.getElementById('btn-esp-mais');
const btnGeoCilindro = document.getElementById('btn-geo-cilindro');
const btnGeoEsfera = document.getElementById('btn-geo-esfera');

const dispGeometria = document.getElementById('display-geometria');
const dispEspessura = document.getElementById('display-espessura');
const dispAmbiente = document.getElementById('display-ambiente');

const telGeometria = document.getElementById('telemetria-geometria');
const telMaterial = document.getElementById('telemetria-material');
const telEspessura = document.getElementById('telemetria-espessura');
const telTempCombustivel = document.getElementById('telemetria-temp-combustivel');
const telFluxo = document.getElementById('telemetria-fluxo');
const telEvaporacao = document.getElementById('telemetria-evaporacao');
const painelStatus = document.getElementById('painel-status');
const logBox = document.getElementById('feedback-log');

const tempCtx = document.getElementById('tempChart');
const resistCtx = document.getElementById('resistChart');
let tempChart = null;
let resistChart = null;

let geometria = 'cilindro'; // 'cilindro' | 'esfera'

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
          title: { display: true, text: 'Raio (r)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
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

  if (resistChart) { resistChart.destroy(); }
  resistChart = new Chart(resistCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Resistência térmica',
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
          title: { display: true, text: 'Resistência (K/W)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
      },
    },
  });
}

// ── Modelo físico ──────────────────────────────────────────
function areaExterna(r2) {
  return geometria === 'esfera'
    ? 4 * Math.PI * r2 * r2
    : 2 * Math.PI * r2 * TANK_LENGTH;
}

function resistenciaCondutiva(k, r2) {
  if (geometria === 'esfera') {
    return (1 / (4 * Math.PI * k)) * (1 / R1 - 1 / r2);
  }
  return Math.log(r2 / R1) / (2 * Math.PI * k * TANK_LENGTH);
}

function resistenciaConvectiva(r2) {
  return 1 / (H_CONV * areaExterna(r2));
}

function resistenciaTotal(k, espessuraM) {
  const r2 = R1 + espessuraM;
  return resistenciaCondutiva(k, r2) + resistenciaConvectiva(r2);
}

function calcularCenario() {
  const materialKey = inMaterial.value;
  const material = MATERIAIS[materialKey];
  const espessuraMm = parseFloat(inEspessura.value);
  const espessuraM = espessuraMm / 1000;
  const tExt = parseFloat(inAmbiente.value);

  const R = resistenciaTotal(material.k, espessuraM);
  const dT = Math.abs(tExt - T_FUEL);
  const q = dT / R;
  const evaporacao = q * EVAP_POR_WATT;

  return { material, espessuraMm, espessuraM, tExt, R, q, evaporacao };
}

// ── Atualização da UI ──────────────────────────────────────
function recalcularCenario() {
  const { material, espessuraMm, tExt, R, q, evaporacao } = calcularCenario();

  dispGeometria.innerText = geometria === 'esfera' ? 'Esfera' : 'Cilindro';
  dispEspessura.innerText = `${espessuraMm.toFixed(0)} mm`;
  dispAmbiente.innerText = `${tExt.toFixed(0)} °C`;

  telGeometria.innerText = geometria === 'esfera' ? 'Esfera' : 'Cilindro';
  telMaterial.innerText = material.nome;
  telEspessura.innerText = `${espessuraMm.toFixed(0)} mm`;
  telTempCombustivel.innerText = `${T_FUEL.toFixed(1)} °C`;
  telFluxo.innerText = `${q.toFixed(1)} W`;
  telEvaporacao.innerText = `${evaporacao.toFixed(2)} kg/h`;

  atualizarPainelStatus(q);
  atualizarGraficoTemperatura(material, espessuraMm, tExt);
  atualizarGraficoResistencia(material);
}

function atualizarPainelStatus(q) {
  const seguro = q <= Q_LIMIT;
  if (!seguro) {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-red-950/40 border-red-500/50 text-red-400";
    painelStatus.innerHTML = `🚨 ALERTA: fluxo de ${q.toFixed(0)} W acima do limite operacional (${Q_LIMIT} W).`;
  } else {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-green-950/40 border-green-500/50 text-green-400";
    painelStatus.innerHTML = `✅ ESTÁVEL — fluxo dentro do limite operacional.`;
  }
  if (typeof atualizarBotaoAvancar === 'function') atualizarBotaoAvancar(seguro);
}

function atualizarGraficoTemperatura(material, espessuraMm, tExt) {
  const r2 = R1 + espessuraMm / 1000;
  const R_cond = resistenciaCondutiva(material.k, r2);
  const R_conv = resistenciaConvectiva(r2);
  const R_tot = R_cond + R_conv;
  const dT = Math.abs(tExt - T_FUEL);
  const q = dT / R_tot;

  // sentido do fluxo: do ambiente (mais quente, se T_ext > T_FUEL) para o combustível
  const sentido = tExt > T_FUEL ? 1 : -1;
  const T_superficie = T_FUEL + sentido * q * R_cond;

  const labels = [`${(R1 * 1000).toFixed(0)}mm (tanque)`, `${(r2 * 1000).toFixed(0)}mm (isolante)`];
  const dados = [T_FUEL, T_superficie];

  tempChart.data.labels = labels;
  tempChart.data.datasets[0].data = dados;
  tempChart.update();
}

function atualizarGraficoResistencia(material) {
  const labels = [];
  const dados = [];

  for (let espMm = 5; espMm <= 150; espMm += 5) {
    const r2 = R1 + espMm / 1000;
    const R = resistenciaCondutiva(material.k, r2) + resistenciaConvectiva(r2);
    labels.push(espMm.toFixed(0));
    dados.push(R);
  }

  resistChart.data.labels = labels;
  resistChart.data.datasets[0].data = dados;
  resistChart.update();
}

// ── Feedback contextual ─────────────────────────────────────
function atualizarFeedback() {
  const { q, evaporacao } = calcularCenario();

  if (q <= Q_LIMIT) {
    const reducaoEvap = Math.max(0, 100 - (evaporacao / 0.24) * 100);
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-green-950/40 border-green-500 text-green-400";
    logBox.innerHTML = `✅ SISTEMA OTIMIZADO<br><br>A geometria e o isolamento escolhidos aumentaram a resistência térmica.<br>Evaporação estimada: ${evaporacao.toFixed(2)} kg/h.`;
  } else {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-red-950/40 border-red-500 text-red-400";
    logBox.innerHTML = `🚨 FALHA<br><br>A resistência térmica é insuficiente para a configuração atual.<br>O combustível está evaporando a ${evaporacao.toFixed(2)} kg/h, acima do limite seguro.<br>Aumente a espessura, troque o material ou avalie outra geometria.`;
  }
}

function recalcularTudo() {
  recalcularCenario();
  atualizarFeedback();
}

// ── Eventos ──────────────────────────────────────────────────
inMaterial.addEventListener('change', recalcularTudo);
inEspessura.addEventListener('input', recalcularTudo);
inAmbiente.addEventListener('input', recalcularTudo);

btnEspMenos.addEventListener('click', () => {
  inEspessura.value = Math.max(parseFloat(inEspessura.min), parseFloat(inEspessura.value) - 5);
  recalcularTudo();
});
btnEspMais.addEventListener('click', () => {
  inEspessura.value = Math.min(parseFloat(inEspessura.max), parseFloat(inEspessura.value) + 5);
  recalcularTudo();
});

function selecionarGeometria(novaGeometria) {
  geometria = novaGeometria;
  const ativo = "flex-1 bg-gray-950 border border-cyan-500 text-cyan-400 text-xs rounded-lg p-2";
  const inativo = "flex-1 bg-gray-950 border border-gray-800 hover:border-cyan-500 text-gray-400 text-xs rounded-lg p-2";
  btnGeoCilindro.className = geometria === 'cilindro' ? ativo : inativo;
  btnGeoEsfera.className = geometria === 'esfera' ? ativo : inativo;
  recalcularTudo();
}

btnGeoCilindro.addEventListener('click', () => selecionarGeometria('cilindro'));
btnGeoEsfera.addEventListener('click', () => selecionarGeometria('esfera'));
