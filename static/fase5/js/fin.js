// ── Constantes físicas ────────────────────────────────────
const FIN_THICKNESS = 0.003; // m — espessura da aleta (seção retangular)
const FIN_WIDTH = 0.030;     // m — largura da aleta

const T_BASE = 120; // °C — temperatura da base (fixa)
const T_AMB = 20;   // °C — temperatura ambiente/cabine (fixa)
const Q_GERADO = 200; // W — calor que o sistema precisa dissipar

const MATERIAIS = {
  cobre: { nome: 'Cobre', k: 401 },
  aluminio: { nome: 'Alumínio', k: 237 },
  aco: { nome: 'Aço inox', k: 16 },
};

// ── Elementos ──────────────────────────────────────────────
const inMaterial = document.getElementById('input-material');
const inComprimento = document.getElementById('input-comprimento');
const inNumero = document.getElementById('input-numero');
const inH = document.getElementById('input-h');

const btnCompMenos = document.getElementById('btn-comp-menos');
const btnCompMais = document.getElementById('btn-comp-mais');
const btnNumMenos = document.getElementById('btn-num-menos');
const btnNumMais = document.getElementById('btn-num-mais');

const dispComprimento = document.getElementById('display-comprimento');
const dispNumero = document.getElementById('display-numero');
const dispH = document.getElementById('display-h');

const telMaterial = document.getElementById('telemetria-material');
const telNumero = document.getElementById('telemetria-numero');
const telComprimento = document.getElementById('telemetria-comprimento');
const telTempBase = document.getElementById('telemetria-temp-base');
const telTempPonta = document.getElementById('telemetria-temp-ponta');
const telCalor = document.getElementById('telemetria-calor');
const telEficiencia = document.getElementById('telemetria-eficiencia');
const painelStatus = document.getElementById('painel-status');
const logBox = document.getElementById('feedback-log');

const tempCtx = document.getElementById('tempChart');
const heatCtx = document.getElementById('heatChart');
let tempChart = null;
let heatChart = null;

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
          title: { display: true, text: 'Distância da base (x)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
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

  if (heatChart) { heatChart.destroy(); }
  heatChart = new Chart(heatCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Calor removido',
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
          title: { display: true, text: 'Comprimento da aleta (mm)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
        y: {
          title: { display: true, text: 'Calor removido (W)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' },
        },
      },
    },
  });
}

// ── Modelo físico ──────────────────────────────────────────
// Aleta reta, seção retangular constante, extremidade adiabática:
// q_f = sqrt(h*P*k*Ac) * theta_b * tanh(mL) ; m = sqrt(h*P/(k*Ac)) ; eta = tanh(mL)/(mL)
function calcularAleta(k, h, comprimentoM) {
  const Ac = FIN_THICKNESS * FIN_WIDTH;
  const P = 2 * (FIN_THICKNESS + FIN_WIDTH);
  const m = Math.sqrt((h * P) / (k * Ac));
  const mL = m * comprimentoM;
  const thetaB = T_BASE - T_AMB;
  const qFin = Math.sqrt(h * P * k * Ac) * thetaB * Math.tanh(mL);
  const eficiencia = Math.tanh(mL) / mL;
  const tempPonta = T_AMB + thetaB / Math.cosh(mL);
  return { m, mL, qFin, eficiencia, tempPonta };
}

function calcularCenario() {
  const materialKey = inMaterial.value;
  const material = MATERIAIS[materialKey];
  const comprimentoMm = parseFloat(inComprimento.value);
  const comprimentoM = comprimentoMm / 1000;
  const numero = parseInt(inNumero.value, 10);
  const h = parseFloat(inH.value);

  const { mL, qFin, eficiencia, tempPonta } = calcularAleta(material.k, h, comprimentoM);
  const qTotal = qFin * numero;

  return { material, comprimentoMm, comprimentoM, numero, h, mL, qFin, qTotal, eficiencia, tempPonta };
}

// ── Atualização da UI ──────────────────────────────────────
function recalcularCenario() {
  const { material, comprimentoMm, numero, h, qTotal, eficiencia, tempPonta } = calcularCenario();

  dispComprimento.innerText = `${comprimentoMm.toFixed(0)} mm`;
  dispNumero.innerText = `${numero}`;
  dispH.innerText = `${h.toFixed(0)} W/m²·K`;

  telMaterial.innerText = material.nome;
  telNumero.innerText = `${numero}`;
  telComprimento.innerText = `${comprimentoMm.toFixed(0)} mm`;
  telTempBase.innerText = `${T_BASE.toFixed(1)} °C`;
  telTempPonta.innerText = `${tempPonta.toFixed(1)} °C`;
  telCalor.innerText = `${qTotal.toFixed(0)} W`;
  telEficiencia.innerText = `${(eficiencia * 100).toFixed(0)}%`;

  atualizarPainelStatus(qTotal);
  atualizarGraficoTemperatura(material, comprimentoMm, h);
  atualizarGraficoCalor(material, numero, h);
}

function atualizarPainelStatus(qTotal) {
  const seguro = qTotal >= Q_GERADO;
  if (seguro) {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-green-950/40 border-green-500/50 text-green-400";
    painelStatus.innerHTML = `✅ SISTEMA OTIMIZADO — ${qTotal.toFixed(0)} W removidos (≥ ${Q_GERADO} W gerados).`;
  } else {
    painelStatus.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-red-950/40 border-red-500/50 text-red-400";
    painelStatus.innerHTML = `🚨 RADIADOR NO LIMITE: ${qTotal.toFixed(0)} W removidos (< ${Q_GERADO} W gerados).`;
  }
  if (typeof atualizarBotaoAvancar === 'function') atualizarBotaoAvancar(seguro);
}

function atualizarGraficoTemperatura(material, comprimentoMm, h) {
  const comprimentoM = comprimentoMm / 1000;
  const { m } = calcularAleta(material.k, h, comprimentoM);
  const thetaB = T_BASE - T_AMB;

  const labels = [];
  const dados = [];
  const passos = 10;
  for (let i = 0; i <= passos; i++) {
    const x = (comprimentoM * i) / passos;
    const theta = thetaB * Math.cosh(m * (comprimentoM - x)) / Math.cosh(m * comprimentoM);
    labels.push((x * 1000).toFixed(0));
    dados.push(T_AMB + theta);
  }

  tempChart.data.labels = labels;
  tempChart.data.datasets[0].data = dados;
  tempChart.update();
}

function atualizarGraficoCalor(material, numero, h) {
  const labels = [];
  const dados = [];

  for (let compMm = 10; compMm <= 200; compMm += 10) {
    const { qFin } = calcularAleta(material.k, h, compMm / 1000);
    labels.push(compMm.toFixed(0));
    dados.push(qFin * numero);
  }

  heatChart.data.labels = labels;
  heatChart.data.datasets[0].data = dados;
  heatChart.update();
}

// ── Feedback contextual ─────────────────────────────────────
function atualizarFeedback() {
  const { material, qTotal, eficiencia, mL } = calcularCenario();

  if (eficiencia < 0.6) {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-yellow-950/40 border-yellow-500 text-yellow-400";
    logBox.innerHTML = "⚠️ BAIXA EFICIÊNCIA<br><br>A aleta possui dificuldade para conduzir calor até a extremidade.<br>Grande parte da superfície não participa efetivamente da troca térmica.";
  } else if (mL > 2.5) {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-yellow-950/40 border-yellow-500 text-yellow-400";
    logBox.innerHTML = "⚠️ PROJETO INEFICIENTE<br><br>O aumento da área não compensa o baixo gradiente de temperatura.<br>Massa adicional sem ganho térmico significativo.";
  } else if (qTotal >= Q_GERADO) {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-green-950/40 border-green-500 text-green-400";
    logBox.innerHTML = `✅ RADIADOR RECALIBRADO<br><br>A geometria escolhida aumentou a área efetiva de troca térmica.<br>O sistema remove ${qTotal.toFixed(0)} W, suficiente para manter os equipamentos seguros.`;
  } else {
    logBox.className = "text-xs font-bold p-3 rounded border text-left leading-relaxed bg-red-950/40 border-red-500 text-red-400";
    logBox.innerHTML = `🚨 CAPACIDADE INSUFICIENTE<br><br>O radiador remove apenas ${qTotal.toFixed(0)} W, abaixo dos ${Q_GERADO} W gerados.<br>Aumente o comprimento, o número de aletas ou troque o material.`;
  }
}

function recalcularTudo() {
  recalcularCenario();
  atualizarFeedback();
}

// ── Eventos ──────────────────────────────────────────────────
inMaterial.addEventListener('change', recalcularTudo);
inComprimento.addEventListener('input', recalcularTudo);
inNumero.addEventListener('input', recalcularTudo);
inH.addEventListener('input', recalcularTudo);

btnCompMenos.addEventListener('click', () => {
  inComprimento.value = Math.max(parseFloat(inComprimento.min), parseFloat(inComprimento.value) - 10);
  recalcularTudo();
});
btnCompMais.addEventListener('click', () => {
  inComprimento.value = Math.min(parseFloat(inComprimento.max), parseFloat(inComprimento.value) + 10);
  recalcularTudo();
});

btnNumMenos.addEventListener('click', () => {
  inNumero.value = Math.max(parseFloat(inNumero.min), parseFloat(inNumero.value) - 1);
  recalcularTudo();
});
btnNumMais.addEventListener('click', () => {
  inNumero.value = Math.min(parseFloat(inNumero.max), parseFloat(inNumero.value) + 1);
  recalcularTudo();
});
