/**
 * Pantalla 7: Bitácora e historial (A3).
 * Roles permitidos: Capturista, Finanzas (solo lectura), Tesorería (solo lectura), Sistemas.
 */

import { ROLES, VISTAS_META, escapeHtml, getNombreEmpresa } from "../config.js";
import { exportarBitacoraCsv } from "../state.js";

const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;

let filtroBitacoraEstado = "Todos";
let filtroBitacoraTexto = "";

export function renderBitacora(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "bitacora");
  const rol = ROLES[state.rolActual];

  if (!rol?.rutas.includes("bitacora")) {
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
          <strong>Acceso restringido:</strong> El rol ${escapeHtml(rol.nombre)} no consulta la bitácora de cargas.
        </div>
      </div>
    `;
    return;
  }

  const textoNorm = filtroBitacoraTexto.trim().toLowerCase();
  const registros = state.bitacora.filter((b) => {
    const okEst = filtroBitacoraEstado === "Todos" || b.estado === filtroBitacoraEstado;
    const okTxt =
      !textoNorm ||
      [b.id, b.usuario, b.accion, b.cuenta, b.archivo, b.folio, b.detalle, b.empresa]
        .join(" ")
        .toLowerCase()
        .includes(textoNorm);
    return okEst && okTxt;
  });

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · ${rol.bitacoraSoloLectura ? "Modo solo lectura" : "Lectura y exportación"}</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
      <div class="vista-acciones">
        <button type="button" class="btn btn-primario" id="btn-exportar-bitacora">
          Exportar CSV
        </button>
      </div>
    </section>

    <section class="card">
      <div class="filtros-bar">
        <h2>Eventos registrados (${registros.length})</h2>
        <div class="filtros-controles">
          <div class="campo-inline">
            <label for="bit-estado">Estado</label>
            <select id="bit-estado">
              <option value="Todos">Todos</option>
              <option value="Aplicada" ${filtroBitacoraEstado === "Aplicada" ? "selected" : ""}>Aplicada</option>
              <option value="Rechazada" ${filtroBitacoraEstado === "Rechazada" ? "selected" : ""}>Rechazada</option>
              <option value="Enviada al ERP" ${filtroBitacoraEstado === "Enviada al ERP" ? "selected" : ""}>Enviada al ERP</option>
            </select>
          </div>
          <div class="campo-inline">
            <label for="bit-buscar">Buscar</label>
            <input type="search" id="bit-buscar" value="${escapeHtml(filtroBitacoraTexto)}" placeholder="Cuenta, folio o archivo..." />
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha / Hora</th>
              <th>Usuario (rol)</th>
              <th>Acción</th>
              <th>Empresa / Cuenta</th>
              <th>Archivo</th>
              <th>Estado</th>
              <th class="num">Movs</th>
              <th class="num">Duplicados omitidos</th>
              <th>Folio</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            ${registros
              .map((b) => {
                const badgeClase =
                  b.estado === "Enviada al ERP"
                    ? "badge-verde"
                    : b.estado === "Aplicada"
                      ? "badge-info"
                      : "badge-rojo";
                return `
                  <tr>
                    <td><code>${escapeHtml(b.id)}</code></td>
                    <td class="tabular">${escapeHtml(b.fechaHora)}</td>
                    <td>${escapeHtml(b.usuario)}</td>
                    <td>${escapeHtml(b.accion)}</td>
                    <td>${b.empresa ? `${escapeHtml(getNombreEmpresa(b.empresa))} · ` : ""}${escapeHtml(b.cuenta)}</td>
                    <td><small>${escapeHtml(b.archivo)}</small></td>
                    <td><span class="badge ${badgeClase}">${escapeHtml(b.estado)}</span></td>
                    <td class="num">${Number(b.movimientos || 0)}</td>
                    <td class="num">${Number(b.duplicados || 0)}</td>
                    <td><code>${escapeHtml(b.folio)}</code></td>
                    <td><small>${escapeHtml(b.detalle)}</small></td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;

  container.querySelector("#btn-exportar-bitacora")?.addEventListener("click", () => {
    exportarBitacoraCsv(state);
  });

  container.querySelector("#bit-estado")?.addEventListener("change", (e) => {
    filtroBitacoraEstado = e.target.value;
    ctx.rerender();
  });

  container.querySelector("#bit-buscar")?.addEventListener("input", (e) => {
    filtroBitacoraTexto = e.target.value;
    const pos = e.target.selectionStart;
    ctx.rerender();
    const inputNuevo = container.querySelector("#bit-buscar");
    if (inputNuevo) {
      inputNuevo.focus();
      inputNuevo.setSelectionRange(pos, pos);
    }
  });
}
