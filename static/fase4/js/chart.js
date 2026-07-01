const r1 = 0.003;

const inK = document.getElementById('input-k');
const inH = document.getElementById('input-h');
const dispK = document.getElementById('display-k');
const dispH = document.getElementById('display-h');
const telRcrit = document.getElementById('telemetria-rcrit');
const painelAlerta = document.getElementById('painel-alerta');

const ctx = document.getElementById('liveChart');
let liveChart = null;

function inicializarGrafico() {
  if (liveChart) { liveChart.destroy(); }
  liveChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Resistência Térmica Total',
        data: [],
        borderColor: '#00ffcc',
        backgroundColor: 'rgba(0, 255, 204, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        fill: true,
        tension: 0.1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          title: { display: true, text: 'Raio Externo (mm)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' }
        },
        y: {
          title: { display: true, text: 'Resistência (K/W)', color: '#9ca3af', font: { size: 11, family: 'monospace' } },
          grid: { color: '#374151' },
          ticks: { color: '#e5e7eb' }
        }
      }
    }
  });
}

function recalcularCenario() {
  if (!liveChart) return;
  const k = parseFloat(inK.value);
  const h = parseFloat(inH.value);
  dispK.innerText = `${k.toFixed(2)} W/m.K`;
  dispH.innerText = `${h} W/m².K`;
  const rcrit_m = k / h;
  const rcrit_mm = rcrit_m * 1000;
  telRcrit.innerText = `${rcrit_mm.toFixed(1)} mm`;
  if (rcrit_mm > 3) {
    painelAlerta.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-yellow-950/40 border-yellow-500/50 text-yellow-400";
    painelAlerta.innerHTML = `⚠️ Perigo: r_crit (${rcrit_mm.toFixed(1)}mm) maior que o cabo! Isolar vai resfriar ainda mais.`;
  } else {
    painelAlerta.className = "p-2 rounded text-[11px] text-center font-bold border mt-2 uppercase bg-green-950/40 border-green-500/50 text-green-400";
    painelAlerta.innerHTML = `✅ Seguro: r_crit abaixo de 3mm. Qualquer isolamento vai reter calor.`;
  }
  let labelsX = [];
  let dadosY = [];
  for (let r2_mm = 3.1; r2_mm <= 40; r2_mm += 0.5) {
    const r2 = r2_mm / 1000;
    const R_cond = Math.log(r2 / r1) / (2 * Math.PI * k);
    const R_conv = 1 / (2 * Math.PI * r2 * h);
    labelsX.push(r2_mm.toFixed(1));
    dadosY.push(R_cond + R_conv);
  }
  liveChart.data.labels = labelsX;
  liveChart.data.datasets[0].data = dadosY;
  liveChart.update();
}

inK.addEventListener('input', recalcularCenario);
inH.addEventListener('input', recalcularCenario);
