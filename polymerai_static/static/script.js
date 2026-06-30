/* PolymerAI — vanilla JS dashboard */

// ---------- Data ----------
const kpis = [
  { label: "Active Formulations", value: "248", delta: "+12.4%", up: true, icon: "⚗", sub: "vs. last quarter" },
  { label: "Avg. Yield Prediction", value: "92.7%", delta: "+1.8 pts", up: true, icon: "📈", sub: "model v4.2 baseline" },
  { label: "Candidates in Queue", value: "1,420", delta: "−6.3%", up: false, icon: "🧪", sub: "Bayesian search active" },
  { label: "Lab Validation Rate", value: "87.1%", delta: "+3.2%", up: true, icon: "✓", sub: "last 30 days" },
];

const ingredients = [
  { name: "Ethylene (C₂H₄)", cas: "74-85-1", pct: 62.5, role: "Monomer" },
  { name: "1-Hexene", cas: "592-41-6", pct: 8.2, role: "Comonomer" },
  { name: "Ziegler-Natta Cat.", cas: "—", pct: 0.15, role: "Catalyst" },
  { name: "TEAL Co-catalyst", cas: "97-93-8", pct: 0.05, role: "Activator" },
  { name: "Hydrogen", cas: "1333-74-0", pct: 1.4, role: "MW modifier" },
  { name: "Iso-butane (diluent)", cas: "75-28-5", pct: 27.7, role: "Diluent" },
];

const constraints = [
  { label: "Reactor Temperature", min: 60, max: 120, val: flaskData.temperature, unit: "°C" },
  { label: "Pressure", min: 10, max: 50, val: flaskData.pressure, unit: "bar" },
  { label: "Residence Time", min: 0.5, max: 6, val: 2.4, step: 0.1, unit: "hr" },
  { label: "H₂ / C₂ Ratio", min: 0, max: 0.15, val: 0.04, step: 0.005, unit: "mol/mol" },
];

const candidates = [
  { id: "FX-2841", tag: "Top pick", desc: "Bayesian optimizer · iteration 184", conf: 94, yield: "94.2%", cost: "₹78.4/kg" },
  { id: "FX-2839", tag: "Alt", desc: "Pareto frontier · iter 181", conf: 91, yield: "92.8%", cost: "₹81.1/kg" },
  { id: "FX-2826", tag: "Alt", desc: "Reuses validated catalyst lot K-44", conf: 88, yield: "91.5%", cost: "₹79.6/kg" },
  { id: "FX-2811", tag: "Stable", desc: "Robust to ±5°C drift", conf: 84, yield: "90.4%", cost: "₹80.2/kg" },
];

const performance = [
  { label: "Tensile Strength", value: 38.2, unit: "MPa", delta: "+9.1%", tone: "good" },
  { label: "Melt Flow Rate", value: 7.8, unit: "g/10min", delta: "−2.5%", tone: "muted" },
  { label: "Density", value: 0.952, unit: "g/cm³", delta: "On target", tone: "good" },
  { label: "Impact Resistance", value: 24.6, unit: "kJ/m²", delta: "+11.8%", tone: "good" },
];

const compareCols = [
  { id: "Baseline HD-110", tag: "Current", tone: "muted" },
  { id: "FX-2841", tag: "Recommended", tone: "brand" },
  { id: "FX-2839", tag: "Alternative", tone: "muted" },
];
const compareRows = [
  { label: "Predicted yield", values: ["89.4%", "94.2%", "92.8%"], best: 1 },
  { label: "Unit cost (₹/kg)", values: ["82.7", "78.4", "81.1"], best: 1 },
  { label: "CO₂ footprint", values: ["Baseline", "−12%", "−9%"], best: 1 },
  { label: "Tensile strength", values: ["34.1 MPa", "38.2 MPa", "36.7 MPa"], best: 1 },
  { label: "MFR (g/10min)", values: ["8.2", "7.8", "8.0"], best: 2 },
  { label: "Lab validation", values: ["Validated", "Pending", "Pending"], best: 0 },
  { label: "Regulatory (REACH)", values: ["Compliant", "Compliant", "Compliant"], best: -1 },
];

// ---------- Renderers ----------
function renderKpis() {
  document.getElementById("kpiGrid").innerHTML = kpis.map(k => `
    <div class="kpi">
      <div class="kpi-head">
        <div class="kpi-icon">${k.icon}</div>
        <span class="delta ${k.up ? 'up' : 'down'}">${k.up ? '▲' : '▼'} ${k.delta}</span>
      </div>
      <div class="kpi-value">${k.value}</div>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-sub">${k.sub}</div>
    </div>`).join("");
}

function renderIngredients() {
  document.getElementById("ingredientCard").innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h3>Ingredient Selection</h3><p>HDPE slurry process · 6 components</p></div>
        <div class="card-actions">
          <label class="ghost-btn upload-excel-btn">
            Upload Excel
            <input type="file" accept=".xlsx,.xls" hidden />
          </label>
          <button class="ghost-btn">+ Add</button>
        </div>
      </div>
      <div class="ing-search"><input placeholder="Search chemical library (12,481 entries)…"/></div>
      <div class="ing-list">
        ${ingredients.map(c => `
          <div class="ing-row">
            <div>
              <div class="ing-name">${c.name}</div>
              <div class="ing-meta">CAS ${c.cas} · ${c.role}</div>
            </div>
            <div>
              <div class="ing-pct">${c.pct.toFixed(2)}%</div>
              <div class="bar"><span style="width:${Math.min(c.pct * 1.4, 100)}%"></span></div>
            </div>
          </div>`).join("")}
      </div>
      <div class="card-foot">
        <span>Total: <span class="mono">100.00%</span> · Mass balance verified</span>
        <span>Last edit · 2 min ago</span>
      </div>
    </div>`;
}

function renderConstraints() {
  document.getElementById("constraintsCard").innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h3>Formulation Constraints</h3><p>Operating envelope · live solver feedback</p></div>
      </div>
      <div>
        ${constraints.map((c, i) => `
          <div class="constraint">
            <div class="constraint-head">
              <span>${c.label}</span>
              <span class="constraint-val" id="cv${i}">${c.val} ${c.unit}</span>
            </div>
            <input type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.val}"
              oninput="document.getElementById('cv${i}').textContent=this.value+' ${c.unit}'"/>
            <div class="constraint-range"><span>${c.min}</span><span>${c.max}</span></div>
          </div>`).join("")}
      </div>
    </div>`;
}

function renderCandidates() {
  document.getElementById("candidatesCard").innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h3>Candidate Recommendations</h3><p>Ranked by composite objective score</p></div>
      </div>
      <div>
        ${candidates.map(c => {
    const off = 2 * Math.PI * 24 * (1 - c.conf / 100);
    return `
          <div class="candidate">
            <svg class="ring" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" stroke="#e3e7f0" stroke-width="5" fill="none"/>
              <circle cx="28" cy="28" r="24" stroke="#2f6bff" stroke-width="5" fill="none"
                stroke-dasharray="${2 * Math.PI * 24}" stroke-dashoffset="${off}"
                stroke-linecap="round" transform="rotate(-90 28 28)"/>
              <text x="28" y="32" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#1b2a59" font-weight="600">${c.conf}</text>
            </svg>
            <div class="cand-body">
              <div><span class="cand-id">${c.id}</span><span class="cand-tag">${c.tag}</span></div>
              <div class="cand-desc">${c.desc}</div>
              <div class="cand-stats">
                <span>Yield <b>${c.yield}</b></span>
                <span>Cost <b>${c.cost}</b></span>
              </div>
            </div>
            <button class="ghost-btn">Open</button>
          </div>`;
  }).join("")}
      </div>
    </div>`;
}

function renderPerformance() {
  document.getElementById("performanceCard").innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h3>Performance Prediction · FX-2841</h3><p>Surrogate model · 95% confidence</p></div>
        <span class="mono" style="font-size:10px;color:#9aa1ba">48,210 runs</span>
      </div>
      <div class="perf-grid">
        ${performance.map(p => `
          <div class="perf-cell">
            <div class="perf-label">${p.label}</div>
            <div><span class="perf-val">${p.value}</span><span class="perf-unit">${p.unit}</span></div>
            <div class="perf-delta ${p.tone === 'good' ? '' : 'muted'}">${p.delta}</div>
          </div>`).join("")}
      </div>
    </div>`;
}

function renderComparison() {
  document.getElementById("comparisonCard").innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h3>Results Comparison</h3><p>Side-by-side evaluation across 7 KPIs</p></div>
        <div style="display:flex;gap:8px">
          <button class="ghost-btn">Export CSV</button>
          <button class="primary-btn">Promote FX-2841</button>
        </div>
      </div>
      <div style="overflow-x:auto">
        <table>
          <thead>
            <tr><th>Metric</th>
              ${compareCols.map(c => `<th><span class="mono">${c.id}</span><span class="tag-${c.tone === 'brand' ? 'brand' : 'muted'}">${c.tag}</span></th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${compareRows.map(r => `
              <tr>
                <td style="color:var(--muted)">${r.label}</td>
                ${r.values.map((v, i) => `<td class="mono ${r.best === i ? 'best' : ''}">${r.best === i ? '✓ ' : ''}${v}</td>`).join("")}
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
}

// ---------- Charts (Canvas) ----------
function drawArea() {
  const c = document.getElementById("areaChart");
  const ctx = c.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth, h = 240;
  c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const pad = { l: 40, r: 20, t: 20, b: 30 };
  const W = w - pad.l - pad.r, H = h - pad.t - pad.b;
  // gridlines
  ctx.strokeStyle = "#eef1f7"; ctx.lineWidth = 1;
  ctx.fillStyle = "#9aa1ba"; ctx.font = "10px Inter";
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (H / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    ctx.fillText(100 - i * 5 + "%", 6, y + 3);
  }

  const predicted = [88, 89, 90.5, 91, 92.5, 93, 92.8, 93.5, 94.1, 93.8, 94.5, 94.2];
  const actual = [87, 88.5, 89.8, 90.6, 91.2, 92, 92.5, 92.8, 93.6, 93.4, 93.9, 93.7];
  const xs = i => pad.l + (W / (predicted.length - 1)) * i;
  const ys = v => pad.t + H - ((v - 80) / 20) * H;

  // area
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + H);
  grad.addColorStop(0, "rgba(47,107,255,0.35)");
  grad.addColorStop(1, "rgba(47,107,255,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(xs(0), ys(predicted[0]));
  predicted.forEach((v, i) => ctx.lineTo(xs(i), ys(v)));
  ctx.lineTo(xs(predicted.length - 1), pad.t + H);
  ctx.lineTo(xs(0), pad.t + H);
  ctx.closePath(); ctx.fill();

  // predicted line
  ctx.strokeStyle = "#2f6bff"; ctx.lineWidth = 2;
  ctx.beginPath();
  predicted.forEach((v, i) => i ? ctx.lineTo(xs(i), ys(v)) : ctx.moveTo(xs(i), ys(v)));
  ctx.stroke();

  // actual dashed
  ctx.strokeStyle = "#1b2a59"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
  ctx.beginPath();
  actual.forEach((v, i) => i ? ctx.lineTo(xs(i), ys(v)) : ctx.moveTo(xs(i), ys(v)));
  ctx.stroke();
  ctx.setLineDash([]);

  // legend
  ctx.fillStyle = "#2f6bff"; ctx.fillRect(pad.l, 4, 10, 3);
  ctx.fillStyle = "#171c2e"; ctx.fillText("Predicted", pad.l + 14, 10);
  ctx.fillStyle = "#1b2a59"; ctx.fillRect(pad.l + 80, 4, 10, 3);
  ctx.fillStyle = "#171c2e"; ctx.fillText("Actual", pad.l + 94, 10);
}

function drawRadar() {
  const c = document.getElementById("radarChart");
  const ctx = c.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth, h = 240;
  c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 30;
  const labels = ["Yield", "Strength", "Cost", "CO₂", "MFR"];
  const a = [0.94, 0.92, 0.85, 0.88, 0.82];
  const b = [0.89, 0.80, 0.78, 0.72, 0.90];
  const n = labels.length;

  // grid
  ctx.strokeStyle = "#e3e7f0";
  for (let r = 1; r <= 4; r++) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI / n) * i;
      const x = cx + Math.cos(ang) * R * r / 4, y = cy + Math.sin(ang) * R * r / 4;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.stroke();
  }
  // axes + labels
  ctx.fillStyle = "#6a7191"; ctx.font = "11px Inter";
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI / n) * i;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.stroke();
    const lx = cx + Math.cos(ang) * (R + 16), ly = cy + Math.sin(ang) * (R + 16);
    ctx.textAlign = "center"; ctx.fillText(labels[i], lx, ly + 3);
  }

  function poly(values, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI / n) * i;
      const x = cx + Math.cos(ang) * R * values[i], y = cy + Math.sin(ang) * R * values[i];
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
  }
  poly(b, "rgba(27,42,89,0.10)", "#1b2a59");
  poly(a, "rgba(47,107,255,0.25)", "#2f6bff");
}

// ---------- Boot ----------
document.addEventListener("DOMContentLoaded", () => {
  renderKpis();
  renderIngredients();
  renderConstraints();
  renderCandidates();
  renderPerformance();
  renderComparison();
  drawArea();
  drawRadar();
  window.addEventListener("resize", () => { drawArea(); drawRadar(); });
});
