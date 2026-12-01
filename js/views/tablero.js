/**
 * Pantalla 6: Tablero ejecutivo (A6; prototipo de la vista en Power BI).
 * Roles permitidos: Finanzas / Dirección y Sistemas (S-01).
 */

import {
  BANCOS,
  EMPRESAS,
  ESCENARIOS_CRITICOS,
  ROLES,
  VISTAS_META,
  escapeHtml,
  getNombreEmpresa,
} from "../config.js";
import { CORTES_SIMULADOS_PILOTO, DEFINICIONES_KPI } from "../data.js";
import { calcularKPIs, evaluarEstatusCuenta } from "../kpis.js";
import { guardarEstado } from "../state.js";

const ICONO_INFO = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>`;
const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;

let empresaTablero = "Todas";
let instanciasGraficas = [];

function destruirGraficasPrevias() {
  for (const ch of instanciasGraficas) {
    try {
      ch.destroy();
    } catch {
      // Ignorar si ya fue destruida
    }
  }
  instanciasGraficas = [];
}

export function renderTablero(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "tablero");
  const rol = ROLES[state.rolActual];

  if (!rol?.rutas.includes("tablero")) {
    destruirGraficasPrevias();
    container.innerHTML = `
      <section class="vista-header">
        <div>
          <span class="vista-kicker">Pantalla ${meta.numero}</span>
          <h1>${escapeHtml(meta.titulo)}</h1>
          <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
        </div>
      </section>
      <div class="alert alert-rojo">
        ${ICONO_ALERTA}
        <div class="alert-body">
          <strong>Acceso restringido:</strong> El Tablero ejecutivo está disponible para Finanzas / Dirección y Sistemas (S-01).
        </div>
      </div>
    `;
    return;
  }

  const escenarioId = state.escenarioTablero || "normal";
  const kpis = calcularKPIs(state, { empresa: empresaTablero, escenarioId });
  const escenario = kpis.escenario;

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Roles: Finanzas / Dirección y Sistemas</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
      <div class="vista-acciones">
        <div class="campo-inline">
          <label for="tab-empresa">Empresa</label>
          <select id="tab-empresa">
            <option value="Todas">Todas (Corporativo)</option>
            ${EMPRESAS.map(
              (emp) =>
                `<option value="${escapeHtml(emp)}" ${empresaTablero === emp ? "selected" : ""}>${escapeHtml(getNombreEmpresa(emp))}</option>`
            ).join("")}
          </select>
        </div>
      </div>
    </section>

    <div class="alert alert-info">
      ${ICONO_INFO}
      <div class="alert-body">
        <strong>Nota de arquitectura:</strong> Valores simulados; en producción se alimenta de vistas SQL Server/PostgreSQL y se actualiza a las 9:30 y 13:00.
      </div>
    </div>

    <section class="card escenarios-panel">
      <h2>Escenarios críticos de decisión</h2>
      <div class="escenarios-botones">
        ${Object.values(ESCENARIOS_CRITICOS)
          .map(
            (esc) => `
          <button type="button" class="btn ${esc.id === escenarioId ? "btn-primario" : "btn-secundario"} btn-sm" data-escenario="${esc.id}">
            ${escapeHtml(esc.nombre)}
          </button>
        `
          )
          .join("")}
      </div>
      <div class="escenario-detalle ${escenarioId === "normal" ? "normal" : "critico"}">
        <div>
          <strong>Situación (${escapeHtml(escenario.nombre)}):</strong>
          ${escapeHtml(escenario.resumen)}
          ${
            escenarioId === "cierre_mes"
              ? ` <strong class="tabular">Volumen del día:</strong> ${escenario.cargasDelDia} cargas (normal 36).`
              : ""
          }
          ${
            escenarioId === "caida_banorte" && escenario.coberturaOverride?.liquidezSinConfirmarPct
              ? `<div class="margen-top-xs"><strong>Liquidez sin confirmar por empresa:</strong> ${EMPRESAS.map(
                  (e) => `${escapeHtml(getNombreEmpresa(e))}: ${escenario.coberturaOverride.liquidezSinConfirmarPct[e]}%`
                ).join(" · ")}</div>`
              : ""
          }
        </div>
        <div class="escenario-decision">
          <strong>Decisión recomendada:</strong> ${escapeHtml(escenario.decision)}
        </div>
      </div>
    </section>

    <div class="grid-3">
      ${kpis.tarjetas
        .map(
          (k) => `
        <article class="card kpi-card">
          <div class="kpi-top">
            <span class="kpi-id">${escapeHtml(k.id)} · ${escapeHtml(k.tipo)}</span>
            <span class="kpi-estado-dot ${k.semaforo}">
              ${k.semaforo === "verde" ? "En meta" : k.semaforo === "ambar" ? "Atención" : "Fuera de meta"}
            </span>
          </div>
          <h3>${escapeHtml(k.titulo)}</h3>
          <strong class="kpi-valor">${escapeHtml(k.valor)}</strong>
          <p class="kpi-detalle">${escapeHtml(k.detalle)}</p>
          <div class="kpi-pies">
            <span><strong>Base:</strong> ${escapeHtml(k.base)}</span>
            <span><strong>Meta:</strong> ${escapeHtml(k.meta)}</span>
          </div>
        </article>
      `
        )
        .join("")}
    </div>

    <div class="grid-3">
      <section class="card chart-card">
        <h3>Cobertura por banco vs meta 95%</h3>
        <p class="texto-suave">Porcentaje de cuentas cargadas por institución financiera.</p>
        <div class="chart-wrap"><canvas id="chart-cobertura-banco" aria-label="Gráfica de cobertura por banco"></canvas></div>
      </section>

      <section class="card chart-card">
        <h3>Conciliación automática vs diferencias</h3>
        <p class="texto-suave"><strong>Simulación del piloto (proyección, el piloto arranca en enero 2027)</strong></p>
        <div class="chart-wrap"><canvas id="chart-conciliacion-cortes" aria-label="Gráfica de proyección del piloto"></canvas></div>
      </section>

      <section class="card chart-card">
        <h3>Composición del saldo por empresa (%)</h3>
        <p class="texto-suave">Distribución porcentual relativa (sin montos absolutos).</p>
        <div class="chart-wrap"><canvas id="chart-composicion-empresa" aria-label="Gráfica de composición porcentual del saldo por empresa"></canvas></div>
      </section>
    </div>

    <section class="card">
      <h2>Diccionario oficial de KPIs (KPI1–KPI6)</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>KPI</th>
              <th>Tipo</th>
              <th>Fórmula</th>
              <th>Fuente</th>
              <th>Frecuencia</th>
              <th>Base actual</th>
              <th>Meta</th>
              <th>Para qué sirve</th>
            </tr>
          </thead>
          <tbody>
            ${DEFINICIONES_KPI.map(
              (d) => `
              <tr>
                <td><strong>${escapeHtml(d.id)}</strong><br/><small class="texto-suave">${escapeHtml(d.nombre)}</small></td>
                <td><span class="badge ${d.tipo === "Leading" ? "badge-info" : "badge-ambar"}">${escapeHtml(d.tipo)}</span></td>
                <td><small>${escapeHtml(d.formula)}</small></td>
                <td><small>${escapeHtml(d.fuente)}</small></td>
                <td>${escapeHtml(d.frecuencia)}</td>
                <td><small>${escapeHtml(d.base)}</small></td>
                <td><strong>${escapeHtml(d.meta)}</strong></td>
                <td><small>${escapeHtml(d.paraQueSirve)}</small></td>
              </tr>
            `
            ).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;

  container.querySelector("#tab-empresa")?.addEventListener("change", (e) => {
    empresaTablero = e.target.value;
    ctx.rerender();
  });

  container.querySelectorAll("[data-escenario]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.escenarioTablero = btn.getAttribute("data-escenario");
      guardarEstado(state);
      ctx.rerender();
    });
  });

  dibujarGraficasTablero(container, state, escenarioId);
}

function leerTokensCss() {
  const styles = getComputedStyle(document.documentElement);
  const getVar = (nombre, respaldo) => styles.getPropertyValue(nombre).trim() || respaldo;
  return {
    esOscuro: document.documentElement.getAttribute("data-theme") === "dark",
    surface: getVar("--surface", "#FFFFFF"),
    border: getVar("--border", "#E4E4E7"),
    text: getVar("--text", "#18181B"),
    textSecondary: getVar("--text-secondary", "#71717A"),
    accent: getVar("--accent", "#2563EB"),
    success: getVar("--success", "#16A34A"),
    warning: getVar("--warning", "#D97706"),
    error: getVar("--error", "#DC2626"),
    chartGrid: getVar("--chart-grid", "rgba(24, 24, 27, 0.06)"),
    chartNeutral: getVar("--chart-neutral", "#D4D4D8"),
    chartTarget: getVar("--chart-target", "#3F3F46"),
  };
}

function dibujarGraficasTablero(container, state, escenarioId) {
  destruirGraficasPrevias();
  if (typeof globalThis.Chart === "undefined") return;

  const t = leerTokensCss();
  const tooltipConfig = {
    backgroundColor: t.surface,
    titleColor: t.text,
    bodyColor: t.textSecondary,
    borderColor: t.border,
    borderWidth: 1,
    padding: 10,
    cornerRadius: 8,
  };
  const legendConfig = {
    position: "top",
    align: "start",
    labels: {
      color: t.textSecondary,
      font: { size: 12, family: "Inter, system-ui, sans-serif" },
      boxWidth: 10,
      boxHeight: 10,
      usePointStyle: true,
      pointStyle: "circle",
    },
  };

  const cuentasBase =
    empresaTablero === "Todas"
      ? state.cuentas
      : state.cuentas.filter((c) => c.empresa === empresaTablero);

  // 1) Cobertura por banco vs meta 95%
  const bancosPresentes = BANCOS.filter((b) => cuentasBase.some((c) => c.banco === b));
  const porcentajesBanco = bancosPresentes.map((banco) => {
    const delBanco = cuentasBase.filter((c) => c.banco === banco);
    const cargadas = delBanco.filter(
      (c) => evaluarEstatusCuenta(c, state.horaSimulada, state.parametros, escenarioId).cargadaALaHora
    ).length;
    return Number(((cargadas / delBanco.length) * 100).toFixed(1));
  });

  const pluginMeta95 = {
    id: "lineaMeta95",
    afterDatasetsDraw(chart) {
      const xScale = chart.scales?.x;
      const area = chart.chartArea;
      if (!xScale || !area) return;
      const xPos = xScale.getPixelForValue(95);
      const { ctx } = chart;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = t.chartTarget;
      ctx.moveTo(xPos, area.top);
      ctx.lineTo(xPos, area.bottom);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = t.chartTarget;
      ctx.font = "600 11px Inter, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("Meta 95%", xPos - 4, area.top - 4);
      ctx.restore();
    },
  };

  const ctx1 = container.querySelector("#chart-cobertura-banco");
  if (ctx1) {
    instanciasGraficas.push(
      new globalThis.Chart(ctx1, {
        type: "bar",
        plugins: [pluginMeta95],
        data: {
          labels: bancosPresentes,
          datasets: [
            {
              label: "% Cobertura actual",
              data: porcentajesBanco,
              backgroundColor: porcentajesBanco.map((p) =>
                p >= 95 ? t.success : p >= 80 ? t.warning : t.error
              ),
              borderWidth: 0,
              borderRadius: 4,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          layout: {
            padding: { top: 18 },
          },
          scales: {
            x: {
              min: 0,
              max: 100,
              border: { display: false },
              ticks: { color: t.textSecondary, font: { size: 11 } },
              grid: { color: t.chartGrid },
            },
            y: {
              border: { display: false },
              ticks: { color: t.textSecondary, font: { size: 11 } },
              grid: { display: false },
            },
          },
          plugins: {
            legend: { display: false },
            tooltip: tooltipConfig,
          },
        },
      })
    );
  }

  // 2) Conciliación automática vs diferencias por corte (proyección del piloto)
  const ctx2 = container.querySelector("#chart-conciliacion-cortes");
  if (ctx2) {
    const ajusteEscenario = escenarioId === "conciliacion_baja" ? -16 : 0;
    const etiquetasCortes = ["S1", "S2", "S3", "S4", "Cierre"];
    instanciasGraficas.push(
      new globalThis.Chart(ctx2, {
        type: "bar",
        data: {
          labels: etiquetasCortes,
          datasets: [
            {
              label: "Conciliación automática % (proyección)",
              data: CORTES_SIMULADOS_PILOTO.map((c, idx) =>
                idx === CORTES_SIMULADOS_PILOTO.length - 1 ? Math.max(0, c.autoPct + ajusteEscenario) : c.autoPct
              ),
              backgroundColor: t.accent,
              borderWidth: 0,
              borderRadius: 4,
            },
            {
              label: "Diferencias CxC % (proyección)",
              data: CORTES_SIMULADOS_PILOTO.map((c, idx) =>
                idx === CORTES_SIMULADOS_PILOTO.length - 1 ? Math.min(100, c.difPct - ajusteEscenario) : c.difPct
              ),
              backgroundColor: t.chartNeutral,
              borderWidth: 0,
              borderRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              stacked: true,
              border: { display: false },
              ticks: {
                color: t.textSecondary,
                font: { size: 11 },
                maxRotation: 0,
                minRotation: 0,
                autoSkip: false,
              },
              grid: { display: false },
            },
            y: {
              stacked: true,
              min: 0,
              max: 100,
              border: { display: false },
              ticks: { color: t.textSecondary, font: { size: 11 } },
              grid: { color: t.chartGrid },
            },
          },
          plugins: {
            legend: legendConfig,
            tooltip: tooltipConfig,
          },
        },
      })
    );
  }

  // 3) Composición del saldo por empresa en % (sin montos absolutos)
  const ctx3 = container.querySelector("#chart-composicion-empresa");
  if (ctx3) {
    const totalesPorEmpresa = EMPRESAS.map((emp) =>
      state.cuentas
        .filter((c) => c.empresa === emp)
        .reduce((acc, c) => acc + Number(c.saldoCierreAnterior || 0), 0)
    );
    const granTotal = totalesPorEmpresa.reduce((a, b) => a + b, 0) || 1;
    const pctPorEmpresa = totalesPorEmpresa.map((v) => Number(((v / granTotal) * 100).toFixed(1)));
    const paletaDona = t.esOscuro
      ? [t.accent, "#60A5FA", "#71717A", "#3F3F46"]
      : [t.accent, "#60A5FA", "#94A3B8", "#D4D4D8"];

    instanciasGraficas.push(
      new globalThis.Chart(ctx3, {
        type: "doughnut",
        data: {
          labels: EMPRESAS.map((emp, i) => `${getNombreEmpresa(emp)} (${pctPorEmpresa[i]}%)`),
          datasets: [
            {
              data: pctPorEmpresa,
              backgroundColor: paletaDona,
              borderWidth: 2,
              borderColor: t.surface,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "70%",
          plugins: {
            legend: {
              position: "top",
              align: "start",
              labels: {
                color: t.textSecondary,
                font: { size: 12, family: "Inter, system-ui, sans-serif" },
                boxWidth: 10,
                boxHeight: 10,
                usePointStyle: true,
                pointStyle: "circle",
              },
            },
            tooltip: {
              ...tooltipConfig,
              callbacks: {
                label: (ctxTooltip) => `${ctxTooltip.label}`,
              },
            },
          },
        },
      })
    );
  }
}
