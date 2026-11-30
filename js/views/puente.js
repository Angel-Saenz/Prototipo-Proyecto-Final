/**
 * Pantalla 2: Puente al ERP (A4).
 * Roles permitidos: Capturista (T-02) y Sistemas (S-01).
 */

import {
  ROLES,
  VISTAS_META,
  escapeHtml,
  formatMoneda,
  getNombreEmpresa,
} from "../config.js";
import { enviarCargaAlErp } from "../state.js";

const ICONO_CANDADO = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>`;
const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;
const ICONO_CHECK = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>`;
const ICONO_INBOX = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" /></svg>`;

let ultimoEnvioResultado = null;

export function renderPuente(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "puente");
  const rol = ROLES[state.rolActual];

  if (!rol?.rutas.includes("puente")) {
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
          <strong>Acceso restringido:</strong> El Puente al ERP solo puede ser operado por Capturista (T-02) y Sistemas (S-01).
        </div>
      </div>
    `;
    return;
  }

  const pendientes = state.cargasPendientesErp.filter((c) => c.estado === "Aplicada");
  const enviadas = state.cargasPendientesErp.filter((c) => c.estado === "Enviada al ERP");

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Roles: Capturista y Sistemas</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
    </section>

    <div class="alert alert-rojo" role="status">
      ${ICONO_CANDADO}
      <div class="alert-body">
        <span class="badge badge-rojo">TO-BE ACTIVO</span>
        <strong>Carga manual en ERP Tesorería: DESHABILITADA</strong> — La doble captura quedó apagada; los movimientos solo entran al ERP ordenados por fecha desde Saldos.
      </div>
    </div>

    ${
      ultimoEnvioResultado
        ? `
      <div class="alert alert-verde">
        ${ICONO_CHECK}
        <div class="alert-body">
          <strong>Envío al ERP completado (Folio ${escapeHtml(ultimoEnvioResultado.folioErp)}):</strong>
          ${ultimoEnvioResultado.insertados.length} movimiento(s) ordenados cronológicamente e insertados en <code>ERP Tesorería (SQL Server)</code>.
          Saldo corrido final recalculado: <strong class="tabular">${formatMoneda(ultimoEnvioResultado.saldoFinal)}</strong>.
        </div>
      </div>
    `
        : ""
    }

    <section class="card">
      <h2>Cola de cargas "Aplicadas" listas para enviar al ERP (${pendientes.length})</h2>
      ${
        pendientes.length === 0
          ? `
        <div class="empty-state">
          ${ICONO_INBOX}
          <p>No hay cargas pendientes en cola. Carga primero un archivo válido en <strong>1. Carga y validación</strong> (por ejemplo <code>ok_banorte_14.csv</code>).</p>
          <button type="button" class="btn btn-secundario btn-sm" id="btn-puente-ir-carga">Ir a Carga multibanco</button>
        </div>
      `
          : `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Folio carga</th>
                <th>Empresa</th>
                <th>Cuenta</th>
                <th>Archivo</th>
                <th class="num">Movs nuevos</th>
                <th class="num">Duplicados omitidos</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              ${pendientes
                .map(
                  (c) => `
                <tr>
                  <td><code>${escapeHtml(c.folioCarga)}</code></td>
                  <td>${escapeHtml(getNombreEmpresa(c.empresa))}</td>
                  <td><strong>${escapeHtml(c.cuentaMascara)}</strong></td>
                  <td>${escapeHtml(c.archivo)}</td>
                  <td class="num">${c.movimientos.length}</td>
                  <td class="num">${c.duplicadosOmitidos}</td>
                  <td><span class="badge badge-info">${escapeHtml(c.estado)}</span></td>
                  <td>
                    <button type="button" class="btn btn-primario btn-sm" data-enviar-folio="${escapeHtml(c.folioCarga)}">
                      Enviar al ERP
                    </button>
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `
      }
      ${
        enviadas.length > 0
          ? `<p class="texto-suave margen-top-sm">Cargas ya procesadas en esta sesión: ${enviadas
              .map((e) => `${e.folioCarga} (${e.folioErp})`)
              .join(", ")}.</p>`
          : ""
      }
    </section>

    <section class="card">
      <h2>Tabla destino simulada: ERP Tesorería (SQL Server)</h2>
      <p class="texto-suave">
        Cada lote enviado ordena primero las filas por fecha ascendente (evitando saldos corridos rotos) y calcula el saldo acumulado línea por línea.
      </p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Folio ERP</th>
              <th>Empresa</th>
              <th>Cuenta</th>
              <th>Fecha</th>
              <th>Descripción</th>
              <th>Referencia</th>
              <th class="num">Cargo</th>
              <th class="num">Abono</th>
              <th class="num">Saldo corrido</th>
            </tr>
          </thead>
          <tbody>
            ${[...state.erpMovimientos]
              .reverse()
              .map(
                (m) => `
              <tr>
                <td><code>${escapeHtml(m.folio)}</code></td>
                <td>${escapeHtml(getNombreEmpresa(m.empresa))}</td>
                <td>${escapeHtml(m.cuentaMascara)}</td>
                <td class="tabular"><strong>${escapeHtml(m.fecha)}</strong></td>
                <td>${escapeHtml(m.descripcion)}</td>
                <td><code>${escapeHtml(m.referencia)}</code></td>
                <td class="num">${m.cargo > 0 ? formatMoneda(m.cargo) : "—"}</td>
                <td class="num">${m.abono > 0 ? formatMoneda(m.abono) : "—"}</td>
                <td class="num"><strong>${formatMoneda(m.saldoCorrido)}</strong></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;

  container.querySelector("#btn-puente-ir-carga")?.addEventListener("click", () => {
    ctx.navegar("cargar");
  });

  container.querySelectorAll("[data-enviar-folio]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const folio = btn.getAttribute("data-enviar-folio");
      const res = enviarCargaAlErp(state, folio);
      if (res.ok) {
        ultimoEnvioResultado = res;
        ctx.rerender();
      }
    });
  });
}
