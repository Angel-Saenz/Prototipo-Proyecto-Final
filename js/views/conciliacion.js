/**
 * Pantalla 4: Motor de conciliación (A5).
 * Roles permitidos: Sistemas (S-01) ejecuta; CxC consulta resultados en solo lectura.
 */

import { ROLES, VISTAS_META, escapeHtml, formatMoneda, getNombreEmpresa } from "../config.js";
import { ejecutarConciliacionEnEstado } from "../state.js";

const ICONO_INFO = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>`;
const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;
const ICONO_CHECK = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>`;

let filtroRegla = "Todas";
let avisoEjecucion = null;

export function renderConciliacion(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "conciliacion");
  const rol = ROLES[state.rolActual];

  if (!rol?.rutas.includes("conciliacion")) {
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
          <strong>Acceso restringido:</strong> El módulo de conciliación está habilitado para Sistemas (S-01) y CxC.
        </div>
      </div>
    `;
    return;
  }

  const res = state.ultimaConciliacionResumen;
  const movs = state.movimientosConciliacion.filter(
    (m) => filtroRegla === "Todas" || m.reglaAplicada === filtroRegla
  );

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Roles: Sistemas (ejecuta) y CxC (consulta)</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
      <div class="vista-acciones">
        <button type="button" class="btn btn-primario" id="btn-ejecutar-conciliacion" ${rol.puedeConciliar ? "" : "disabled"}>
          Ejecutar conciliación (R1–R4)
        </button>
      </div>
    </section>

    ${
      !rol.puedeConciliar
        ? `<div class="alert alert-info">
            ${ICONO_INFO}
            <div class="alert-body">
              <strong>Vista en modo consulta para ${escapeHtml(rol.nombre)}:</strong> puedes inspeccionar la regla aplicada a cada movimiento y pasar a la <strong>Bandeja de diferencias</strong> para resolver excepciones. La ejecución del motor corresponde a Sistemas (S-01).
            </div>
           </div>`
        : ""
    }

    ${
      avisoEjecucion
        ? `<div class="alert alert-verde">
            ${ICONO_CHECK}
            <div class="alert-body">
              <strong>Motor ejecutado (ventana ±${state.parametros.ventanaDias} días · tolerancia ${formatMoneda(state.parametros.toleranciaCentavos)}):</strong>
              ${avisoEjecucion.pctAuto}% conciliación automática (${avisoEjecucion.conciliadosAuto}/${avisoEjecucion.total});
              ${avisoEjecucion.diferencias} partidas enviadas a Bandeja de diferencias (empates R3 protegidos).
            </div>
           </div>`
        : ""
    }

    <div class="grid-4">
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">% Automático (R1 + R2)</span>
          <span class="kpi-estado-dot ${res.pctAuto >= 80 ? "verde" : "ambar"}">${res.pctAuto >= 80 ? "En meta" : "Atención"}</span>
        </div>
        <strong class="metric-value tabular">${res.pctAuto.toFixed(1)}%</strong>
        <span class="metric-sub">Meta ≥ 80%</span>
      </article>
      <article class="card kpi-card">
        <span class="metric-label">Conciliados con folio auto</span>
        <strong class="metric-value tabular">${res.conciliadosAuto}</strong>
        <span class="metric-sub tabular">+ ${res.conciliadosManual} resuelto(s) manual por CxC</span>
      </article>
      <article class="card kpi-card">
        <span class="metric-label">Enviados a diferencias</span>
        <strong class="metric-value tabular">${res.diferencias}</strong>
        <span class="metric-sub">Reglas R3 y R4</span>
      </article>
      <article class="card kpi-card">
        <span class="metric-label">Total evaluado</span>
        <strong class="metric-value tabular">${res.total}</strong>
        <span class="metric-sub tabular">Ventana activa: ±${state.parametros.ventanaDias} días</span>
      </article>
    </div>

    <section class="card">
      <h2>Reglas en orden estricto (procedimientos almacenados SQL Server)</h2>
      <div class="reglas-resumen-grid">
        <div class="regla-pill"><span class="badge badge-verde">R1</span> <span>Importe exacto + referencia o RFC + fecha ±${state.parametros.ventanaDias} d · <strong>Conciliado</strong></span></div>
        <div class="regla-pill"><span class="badge badge-verde">R2</span> <span>Importe exacto + fecha en ventana, sin referencia, 1 único candidato · <strong>Conciliado</strong></span></div>
        <div class="regla-pill"><span class="badge badge-rojo">R3</span> <span>2 o más candidatos con el mismo importe · <strong>Nunca concilia solo</strong> (acuerdo CxC 09-nov-2026)</span></div>
        <div class="regla-pill"><span class="badge badge-ambar">R4</span> <span>Sin candidato válido · <strong>Diferencias</strong> (sin ref/RFC, pago parcial o fuera de ventana)</span></div>
      </div>

      <div class="filtros-bar margen-top-md">
        <h3>Transparencia de regla aplicada (${movs.length} movimientos)</h3>
        <div class="campo-inline">
          <label for="filtro-regla">Filtrar por regla</label>
          <select id="filtro-regla">
            <option value="Todas">Todas (R1–R4)</option>
            <option value="R1" ${filtroRegla === "R1" ? "selected" : ""}>R1 · Exacta ref/RFC</option>
            <option value="R2" ${filtroRegla === "R2" ? "selected" : ""}>R2 · Candidato único</option>
            <option value="R3" ${filtroRegla === "R3" ? "selected" : ""}>R3 · Empate importe (bloqueado)</option>
            <option value="R4" ${filtroRegla === "R4" ? "selected" : ""}>R4 · Diferencia</option>
          </select>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID Mov</th>
              <th>Empresa</th>
              <th>Fecha</th>
              <th class="num">Importe</th>
              <th>Ref / RFC</th>
              <th>Regla</th>
              <th>Estatus</th>
              <th>Folio</th>
              <th>Explicación del motor</th>
            </tr>
          </thead>
          <tbody>
            ${movs
              .slice(0, 80)
              .map((m) => {
                const badgeEst =
                  m.estatus === "Conciliado" || m.estatus === "Conciliado manual"
                    ? "badge-verde"
                    : "badge-ambar";
                const badgeRegla =
                  m.reglaAplicada === "R1" || m.reglaAplicada === "R2"
                    ? "badge-info"
                    : m.reglaAplicada === "R3"
                      ? "badge-rojo"
                      : "badge-ambar";
                return `
                  <tr>
                    <td><code>${escapeHtml(m.id)}</code></td>
                    <td>${escapeHtml(getNombreEmpresa(m.empresa))}</td>
                    <td class="tabular">${escapeHtml(m.fecha)}</td>
                    <td class="num"><strong>${formatMoneda(m.importe)}</strong></td>
                    <td><small>${escapeHtml(m.referencia || "—")} / ${escapeHtml(m.rfc || "—")}</small></td>
                    <td><span class="badge ${badgeRegla}">${escapeHtml(m.reglaAplicada || "—")}</span></td>
                    <td><span class="badge ${badgeEst}">${escapeHtml(m.estatus)}</span></td>
                    <td><code>${escapeHtml(m.folioConciliacion || "—")}</code></td>
                    <td><small>${escapeHtml(m.explicacion || m.motivoDiferencia || "")}</small></td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
      ${
        movs.length > 80
          ? `<p class="texto-suave margen-top-sm">Mostrando las primeras 80 de ${movs.length} partidas. Usa el filtro de regla para inspeccionar R3 o R4 en detalle.</p>`
          : ""
      }
    </section>
  `;

  container.querySelector("#btn-ejecutar-conciliacion")?.addEventListener("click", () => {
    const ejec = ejecutarConciliacionEnEstado(state, { registrarEnBitacora: true });
    if (ejec.ok) {
      avisoEjecucion = ejec.resumen;
      ctx.rerender();
    }
  });

  container.querySelector("#filtro-regla")?.addEventListener("change", (e) => {
    filtroRegla = e.target.value;
    ctx.rerender();
  });
}
