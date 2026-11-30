/**
 * Pantalla 5: Bandeja de diferencias para CxC (A5).
 * Roles permitidos: CxC y Sistemas (S-01).
 */

import {
  EMPRESAS,
  ROLES,
  VISTAS_META,
  escapeHtml,
  formatMoneda,
  getNombreEmpresa,
} from "../config.js";
import { calcularKPIs } from "../kpis.js";
import { resolverDiferenciaCxC } from "../state.js";

const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;
const ICONO_CHECK = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>`;
const ICONO_INBOX = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" /></svg>`;
const ICONO_USER_CHECK = `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></svg>`;
const ICONO_DOC = `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></svg>`;
const ICONO_CHECK_SIMPLE = `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>`;

let filtrosDif = {
  empresa: "Todas",
  motivo: "Todos",
  asignandoId: null,
  avisoAccion: null,
};

function clasificarGrupoMotivo(motivo) {
  if (!motivo) return "Otro";
  if (motivo.startsWith("Empate de importe")) return "Empate de importe entre 2 clientes";
  if (motivo.startsWith("Pago parcial")) return "Pago parcial (diferencia de $X)";
  if (motivo.startsWith("Fecha fuera de ventana")) return "Fecha fuera de ventana";
  if (motivo.startsWith("Sin referencia")) return "Sin referencia ni RFC";
  return motivo;
}

export function renderDiferencias(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "diferencias");
  const rol = ROLES[state.rolActual];

  if (!rol?.rutas.includes("diferencias")) {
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
          <strong>Acceso restringido:</strong> La bandeja de diferencias corresponde a CxC y Sistemas (S-01).
        </div>
      </div>
    `;
    return;
  }

  const kpis = calcularKPIs(state);

  const todasDiferencias = state.movimientosConciliacion
    .filter((m) => m.estatus === "Diferencia")
    .sort((a, b) => b.importe - a.importe);

  const filtradas = todasDiferencias.filter((m) => {
    const okEmp = filtrosDif.empresa === "Todas" || m.empresa === filtrosDif.empresa;
    const okMot =
      filtrosDif.motivo === "Todos" ||
      clasificarGrupoMotivo(m.motivoDiferencia) === filtrosDif.motivo;
    return okEmp && okMot;
  });

  const partidaEnAsignacion = filtradas.find((m) => m.id === filtrosDif.asignandoId) || null;
  const pctMayor7 = ((kpis.conciliacion.difMayor7 / (state.movimientosConciliacion.length || 1)) * 100);

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Roles: CxC y Sistemas</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
    </section>

    <div class="grid-3">
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">Partidas pendientes en bandeja</span>
          <span class="kpi-estado-dot ambar">Por atender</span>
        </div>
        <strong class="metric-value tabular">${todasDiferencias.length}</strong>
        <span class="metric-sub">Ordenadas por monto descendente</span>
      </article>
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">KPI3 · Conciliación acumulada</span>
          <span class="kpi-estado-dot ${kpis.conciliacion.pctTotal >= 80 ? "verde" : "ambar"}">${kpis.conciliacion.pctTotal >= 80 ? "En meta" : "Atención"}</span>
        </div>
        <strong class="metric-value tabular">${kpis.conciliacion.pctTotal.toFixed(1)}%</strong>
        <span class="metric-sub tabular">${kpis.conciliacion.auto} auto + ${kpis.conciliacion.manual} manual</span>
      </article>
      <article class="card kpi-card">
        <div class="kpi-top">
          <span class="metric-label">KPI4 · Diferencias &gt; 7 días</span>
          <span class="kpi-estado-dot ${pctMayor7 <= 5 ? "verde" : "ambar"}">${pctMayor7 <= 5 ? "En meta" : "Atención"}</span>
        </div>
        <strong class="metric-value tabular">${pctMayor7.toFixed(1)}%</strong>
        <span class="metric-sub tabular">${kpis.conciliacion.difMayor7} partidas con &gt; 7 días</span>
      </article>
    </div>

    ${
      filtrosDif.avisoAccion
        ? `<div class="alert alert-verde">
            ${ICONO_CHECK}
            <div class="alert-body">${escapeHtml(filtrosDif.avisoAccion)}</div>
           </div>`
        : ""
    }

    ${
      partidaEnAsignacion
        ? renderPanelAsignarCliente(partidaEnAsignacion, state)
        : ""
    }

    <section class="card">
      <div class="filtros-bar">
        <h2>Partidas por conciliar (${filtradas.length})</h2>
        <div class="filtros-controles">
          <div class="campo-inline">
            <label for="dif-empresa">Empresa</label>
            <select id="dif-empresa">
              <option value="Todas">Todas</option>
              ${EMPRESAS.map(
                (emp) =>
                  `<option value="${escapeHtml(emp)}" ${filtrosDif.empresa === emp ? "selected" : ""}>${escapeHtml(getNombreEmpresa(emp))}</option>`
              ).join("")}
            </select>
          </div>
          <div class="campo-inline">
            <label for="dif-motivo">Motivo</label>
            <select id="dif-motivo">
              <option value="Todos">Todos los motivos</option>
              <option value="Empate de importe entre 2 clientes" ${filtrosDif.motivo === "Empate de importe entre 2 clientes" ? "selected" : ""}>Empate de importe entre 2 clientes</option>
              <option value="Sin referencia ni RFC" ${filtrosDif.motivo === "Sin referencia ni RFC" ? "selected" : ""}>Sin referencia ni RFC</option>
              <option value="Pago parcial (diferencia de $X)" ${filtrosDif.motivo === "Pago parcial (diferencia de $X)" ? "selected" : ""}>Pago parcial (diferencia de $X)</option>
              <option value="Fecha fuera de ventana" ${filtrosDif.motivo === "Fecha fuera de ventana" ? "selected" : ""}>Fecha fuera de ventana ±N días</option>
            </select>
          </div>
        </div>
      </div>

      ${
        filtradas.length === 0
          ? `<div class="empty-state">${ICONO_INBOX}<p>No hay partidas en diferencias con los filtros seleccionados.</p></div>`
          : `
        <div class="table-wrap">
          <table class="tabla-diferencias">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Empresa</th>
                <th>Cuenta</th>
                <th>Fecha</th>
                <th class="num">Importe</th>
                <th>Antig.</th>
                <th>Motivo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${filtradas
                .map((m) => {
                  const esMayor7 = Number(m.diasSinConciliar || 0) > 7;
                  return `
                    <tr>
                      <td>
                        <code>${escapeHtml(m.id)}</code>
                        ${m.pendienteFicha ? `<div class="margen-top-xs"><span class="badge badge-info">Pendiente de ficha</span></div>` : ""}
                      </td>
                      <td class="col-empresa">${escapeHtml(getNombreEmpresa(m.empresa))}</td>
                      <td class="col-cuenta">${escapeHtml(m.cuentaMascara)}</td>
                      <td class="tabular">${escapeHtml(m.fecha)}</td>
                      <td class="num"><strong>${formatMoneda(m.importe)}</strong></td>
                      <td>
                        <span class="badge ${esMayor7 ? "badge-rojo" : "badge-ambar"} tabular">
                          ${Number(m.diasSinConciliar || 0)} d
                        </span>
                      </td>
                      <td>
                        <span class="badge badge-motivo ${m.reglaAplicada === "R3" ? "badge-rojo" : "badge-ambar"}" title="${escapeHtml(m.motivoDiferencia)}">
                          ${escapeHtml(m.motivoDiferencia)}
                        </span>
                      </td>
                      <td>
                        <div class="acciones-fila">
                          <button
                            type="button"
                            class="btn btn-primario btn-xs"
                            data-accion="asignar"
                            data-id="${escapeHtml(m.id)}"
                            title="Asignar cliente"
                            aria-label="Asignar cliente"
                          >
                            ${ICONO_USER_CHECK}
                            <span>Asignar</span>
                          </button>
                          <button
                            type="button"
                            class="btn btn-terciario btn-xs"
                            data-accion="ficha"
                            data-id="${escapeHtml(m.id)}"
                            title="Solicitar ficha"
                            aria-label="Solicitar ficha"
                            ${m.pendienteFicha ? "disabled" : ""}
                          >
                            ${ICONO_DOC}
                            <span>Ficha</span>
                          </button>
                          <button
                            type="button"
                            class="btn btn-terciario btn-xs"
                            data-accion="manual"
                            data-id="${escapeHtml(m.id)}"
                            title="Conciliar manual"
                            aria-label="Conciliar manual"
                          >
                            ${ICONO_CHECK_SIMPLE}
                            <span>Manual</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `
      }
    </section>
  `;

  container.querySelector("#dif-empresa")?.addEventListener("change", (e) => {
    filtrosDif.empresa = e.target.value;
    ctx.rerender();
  });

  container.querySelector("#dif-motivo")?.addEventListener("change", (e) => {
    filtrosDif.motivo = e.target.value;
    ctx.rerender();
  });

  container.querySelectorAll("[data-accion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const accion = btn.getAttribute("data-accion");

      if (accion === "asignar") {
        filtrosDif.asignandoId = id;
        filtrosDif.avisoAccion = null;
        ctx.rerender();
        return;
      }

      if (accion === "ficha") {
        const res = resolverDiferenciaCxC(state, { movimientoId: id, tipoAccion: "ficha" });
        if (res.ok) {
          filtrosDif.avisoAccion = `Partida ${id} marcada como "Pendiente de ficha" y registrada en bitácora. Cuando llegue la ficha del banco, usa "Asignar cliente" o "Conciliar manual" para cerrar la diferencia y actualizar KPI3/KPI4.`;
          ctx.rerender();
        }
        return;
      }

      if (accion === "manual") {
        const mov = state.movimientosConciliacion.find((x) => x.id === id);
        const polizaAuto =
          mov && (mov.candidatos?.length === 1 || mov.reglaAplicada === "R3")
            ? mov.candidatos?.[0]?.id || null
            : null;
        const res = resolverDiferenciaCxC(state, {
          movimientoId: id,
          tipoAccion: "manual",
          polizaId: polizaAuto,
          nota: "Conciliado manualmente en bandeja CxC",
        });
        if (res.ok) {
          filtrosDif.asignandoId = null;
          filtrosDif.avisoAccion = `Partida ${id} conciliada manualmente (${res.folioManual}). KPI3, KPI4 y bitácora actualizados en vivo.`;
          ctx.rerender();
        }
      }
    });
  });

  container.querySelector("#btn-confirmar-asignacion")?.addEventListener("click", () => {
    const sel = container.querySelector("#sel-cliente-candidato");
    const optSel = sel?.options?.[sel.selectedIndex];
    const polizaElegidaId = sel?.value || null;
    const clienteElegido = optSel?.getAttribute("data-cliente") || "";
    if (!partidaEnAsignacion) return;
    const res = resolverDiferenciaCxC(state, {
      movimientoId: partidaEnAsignacion.id,
      tipoAccion: "asignar",
      clienteSeleccionado: clienteElegido,
      polizaId: polizaElegidaId,
    });
    if (res.ok) {
      filtrosDif.asignandoId = null;
      filtrosDif.avisoAccion = `Cliente "${clienteElegido}" asignado a ${partidaEnAsignacion.id} (${res.folioManual}). KPI3, KPI4 y bitácora actualizados.`;
      ctx.rerender();
    }
  });

  container.querySelector("#btn-cancelar-asignacion")?.addEventListener("click", () => {
    filtrosDif.asignandoId = null;
    ctx.rerender();
  });
}

function renderPanelAsignarCliente(partida, state) {
  const candidatos =
    partida.candidatos && partida.candidatos.length > 0
      ? partida.candidatos
      : state.polizasErp.filter((p) => p.empresa === partida.empresa).slice(0, 6);

  return `
    <section class="card panel-asignacion" role="region" aria-label="Asignar cliente a partida">
      <h3>Asignar cliente a partida ${escapeHtml(partida.id)} (${formatMoneda(partida.importe)})</h3>
      <p class="texto-suave">
        Motivo detectado: <strong>${escapeHtml(partida.motivoDiferencia)}</strong> · Empresa: <strong>${escapeHtml(getNombreEmpresa(partida.empresa))}</strong>
      </p>
      <div class="form-asignacion">
        <div class="campo">
          <label for="sel-cliente-candidato">Selecciona el cliente candidato en libros (ERP)</label>
          <select id="sel-cliente-candidato">
            ${candidatos
              .map(
                (c) =>
                  `<option value="${escapeHtml(c.id)}" data-cliente="${escapeHtml(c.cliente)}">${escapeHtml(c.cliente)} (${escapeHtml(c.rfc)}) · Póliza ${escapeHtml(c.factura)} por ${formatMoneda(c.importe)}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="acciones-grupo">
          <button type="button" class="btn btn-primario" id="btn-confirmar-asignacion">Confirmar y conciliar</button>
          <button type="button" class="btn btn-terciario" id="btn-cancelar-asignacion">Cancelar</button>
        </div>
      </div>
    </section>
  `;
}
