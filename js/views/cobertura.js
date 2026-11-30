/**
 * Pantalla 3: Semáforo de cobertura (A6).
 * Roles permitidos: Tesorería (T-01), Capturista (T-02), Finanzas / Dirección, Sistemas (S-01).
 */

import {
  BANCOS,
  EMPRESAS,
  ROLES,
  VISTAS_META,
  escapeHtml,
  getNombreEmpresa,
} from "../config.js";
import { calcularKPIs, evaluarEstatusCuenta } from "../kpis.js";
import { registrarSimulacionCorte930 } from "../state.js";

const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;
const ICONO_CORREO = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><polyline points="3 7 12 13 21 7" /></svg>`;
const ICONO_CERRAR = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>`;

let filtrosCobertura = {
  empresa: "Todas",
  banco: "Todos",
  mostrarCorreo: false,
};

export function renderCobertura(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "cobertura");
  const rol = ROLES[state.rolActual];

  if (!rol?.rutas.includes("cobertura")) {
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
          <strong>Acceso restringido:</strong> Tu rol actual no consulta el semáforo de cobertura.
        </div>
      </div>
    `;
    return;
  }

  const kpis = calcularKPIs(state);
  const evaluacionesTodas = state.cuentas.map((c) => ({
    cuenta: c,
    estado: evaluarEstatusCuenta(c, state.horaSimulada, state.parametros),
  }));

  const filtradas = evaluacionesTodas.filter(({ cuenta }) => {
    const okEmp = filtrosCobertura.empresa === "Todas" || cuenta.empresa === filtrosCobertura.empresa;
    const okBco = filtrosCobertura.banco === "Todos" || cuenta.banco === filtrosCobertura.banco;
    return okEmp && okBco;
  });

  const faltantes = evaluacionesTodas
    .filter((e) => !e.estado.cargadaALaHora)
    .sort((a, b) => {
      const aBan = a.cuenta.banco === "Banorte" ? 0 : 1;
      const bBan = b.cuenta.banco === "Banorte" ? 0 : 1;
      if (aBan !== bBan) return aBan - bBan;
      return a.estado.claseSemaforo === "rojo" ? -1 : 1;
    });

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Hora simulada: ${escapeHtml(state.horaSimulada)} (corte ${escapeHtml(state.parametros.horaCorte)})</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
      <div class="vista-acciones">
        <button type="button" class="btn btn-primario" id="btn-simular-corte-930">
          Simular corte ${escapeHtml(state.parametros.horaCorte)}
        </button>
      </div>
    </section>

    <div class="grid-4">
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">Cuentas cargadas hoy</span>
          <span class="kpi-estado-dot ${kpis.cobertura.pct >= 95 ? "verde" : "ambar"}">${kpis.cobertura.pct >= 95 ? "En meta" : "Atención"}</span>
        </div>
        <strong class="metric-value tabular">${kpis.cobertura.cargadas} / ${kpis.cobertura.total}</strong>
        <span class="metric-sub tabular">${kpis.cobertura.pct.toFixed(1)}% (meta ≥ 95%)</span>
      </article>
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">Banorte prioritarias</span>
          <span class="kpi-estado-dot ${kpis.cobertura.banorteCargadas === kpis.cobertura.banorteTotal ? "verde" : "rojo"}">${kpis.cobertura.banorteCargadas === kpis.cobertura.banorteTotal ? "En meta" : "Alerta"}</span>
        </div>
        <strong class="metric-value tabular">${kpis.cobertura.banorteCargadas} / ${kpis.cobertura.banorteTotal}</strong>
        <span class="metric-sub tabular">${kpis.cobertura.banortePct.toFixed(1)}% (meta 100%)</span>
      </article>
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">Conciliación automática</span>
          <span class="kpi-estado-dot ${kpis.conciliacion.pctAuto >= 80 ? "verde" : "ambar"}">${kpis.conciliacion.pctAuto >= 80 ? "En meta" : "Atención"}</span>
        </div>
        <strong class="metric-value tabular">${kpis.conciliacion.pctAuto.toFixed(1)}%</strong>
        <span class="metric-sub tabular">${kpis.conciliacion.auto} reglas + ${kpis.conciliacion.manual} manual</span>
      </article>
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">Partidas en diferencias</span>
          <span class="kpi-estado-dot ambar">Pendientes</span>
        </div>
        <strong class="metric-value tabular">${kpis.conciliacion.diferencias}</strong>
        <span class="metric-sub tabular">${kpis.conciliacion.difMayor7} con antigüedad &gt; 7 días</span>
      </article>
    </div>

    ${
      filtrosCobertura.mostrarCorreo
        ? renderVistaPreviaCorreo(faltantes, state)
        : ""
    }

    <section class="card">
      <div class="filtros-bar">
        <h2>Detalle de las 35 cuentas activas</h2>
        <div class="filtros-controles">
          <div class="campo-inline">
            <label for="cob-empresa">Empresa</label>
            <select id="cob-empresa">
              <option value="Todas">Todas (4 empresas)</option>
              ${EMPRESAS.map(
                (emp) =>
                  `<option value="${escapeHtml(emp)}" ${filtrosCobertura.empresa === emp ? "selected" : ""}>${escapeHtml(getNombreEmpresa(emp))}</option>`
              ).join("")}
            </select>
          </div>
          <div class="campo-inline">
            <label for="cob-banco">Banco</label>
            <select id="cob-banco">
              <option value="Todos">Todos (5 bancos + inv.)</option>
              ${BANCOS.map(
                (b) =>
                  `<option value="${escapeHtml(b)}" ${filtrosCobertura.banco === b ? "selected" : ""}>${escapeHtml(b)}</option>`
              ).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Empresa</th>
              <th>Banco</th>
              <th>Cuenta enmascarada</th>
              <th>Última fecha cargada</th>
              <th>Hora carga</th>
              <th>Hora envío ERP</th>
              <th>Estatus</th>
              ${rol.puedeCargar ? "<th>Acción</th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${filtradas
              .map(({ cuenta, estado }) => {
                const badgeClase =
                  estado.claseSemaforo === "verde"
                    ? "badge-verde"
                    : estado.claseSemaforo === "ambar"
                      ? "badge-ambar"
                      : "badge-rojo";
                return `
                  <tr>
                    <td>${escapeHtml(getNombreEmpresa(cuenta.empresa))}</td>
                    <td>${escapeHtml(cuenta.banco)}</td>
                    <td><strong>${escapeHtml(cuenta.mascara)}</strong></td>
                    <td class="tabular">${escapeHtml(cuenta.ultimaFechaCargada)}</td>
                    <td class="tabular">${estado.cargadaALaHora ? escapeHtml(cuenta.horaCarga) : "—"}</td>
                    <td class="tabular">${estado.cargadaALaHora && cuenta.horaEnvioErp ? escapeHtml(cuenta.horaEnvioErp) : "—"}</td>
                    <td><span class="badge ${badgeClase}">${escapeHtml(estado.etiqueta)}</span></td>
                    ${
                      rol.puedeCargar
                        ? `<td>${
                            !estado.cargadaALaHora
                              ? `<button type="button" class="btn btn-secundario btn-xs" data-cargar-cuenta="${escapeHtml(cuenta.id)}">Cargar ahora</button>`
                              : '<span class="texto-suave">Al día</span>'
                          }</td>`
                        : ""
                    }
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;

  container.querySelector("#cob-empresa")?.addEventListener("change", (e) => {
    filtrosCobertura.empresa = e.target.value;
    ctx.rerender();
  });

  container.querySelector("#cob-banco")?.addEventListener("change", (e) => {
    filtrosCobertura.banco = e.target.value;
    ctx.rerender();
  });

  container.querySelector("#btn-simular-corte-930")?.addEventListener("click", () => {
    filtrosCobertura.mostrarCorreo = true;
    registrarSimulacionCorte930(state, faltantes);
    ctx.rerender();
  });

  container.querySelector("#btn-cerrar-correo")?.addEventListener("click", () => {
    filtrosCobertura.mostrarCorreo = false;
    ctx.rerender();
  });

  container.querySelectorAll("[data-cargar-cuenta]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cargar-cuenta");
      ctx.navegar("cargar", { cuenta: id });
    });
  });
}

function renderVistaPreviaCorreo(faltantes, state) {
  const rojas = faltantes.filter((f) => f.estado.claseSemaforo === "rojo").length;
  const ambar = faltantes.filter((f) => f.estado.claseSemaforo === "ambar").length;

  return `
    <section class="card correo-simulado" role="region" aria-label="Vista previa de correo automático de alerta 9:30">
      <div class="correo-header">
        <div class="correo-titulo-wrap">
          ${ICONO_CORREO}
          <div>
            <span class="badge badge-info">Correo simulado · No se envía correo real</span>
            <h3>Alerta automática de corte ${escapeHtml(state.parametros.horaCorte)} — Cobertura bancaria</h3>
          </div>
        </div>
        <button type="button" class="btn btn-terciario btn-icono" id="btn-cerrar-correo" aria-label="Ocultar vista previa del correo">
          ${ICONO_CERRAR}
        </button>
      </div>
      <div class="correo-meta">
        <div><strong>Para:</strong> Tesorería (T-01, T-03, T-04); Gestora / Finanzas</div>
        <div><strong>Asunto:</strong> [Saldos Ruta B] Corte ${escapeHtml(state.horaSimulada)} · ${rojas} alerta(s) crítica(s) y ${ambar} cuenta(s) en revisión</div>
      </div>
      <div class="correo-cuerpo">
        <p>Resumen de cuentas sin carga al corte de las <strong class="tabular">${escapeHtml(state.horaSimulada)}</strong> (priorizando <strong>Banorte</strong>):</p>
        ${
          faltantes.length === 0
            ? `<p class="texto-ok"><strong>Cobertura al 100%:</strong> todas las cuentas activas fueron cargadas y validadas.</p>`
            : `
          <ul>
            ${faltantes
              .map(
                ({ cuenta, estado }) => `
              <li>
                <span class="badge ${estado.claseSemaforo === "rojo" ? "badge-rojo" : "badge-ambar"}">${escapeHtml(estado.etiqueta)}</span>
                <strong>${escapeHtml(cuenta.mascara)}</strong> (${escapeHtml(getNombreEmpresa(cuenta.empresa))}) — Última carga confirmada: ${escapeHtml(cuenta.ultimaFechaCargada)}
              </li>
            `
              )
              .join("")}
          </ul>
        `
        }
      </div>
    </section>
  `;
}
