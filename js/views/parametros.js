/**
 * Pantalla 8: Parámetros del sistema (solo Sistemas S-01).
 */

import { PARAMETROS_DEFAULT, ROLES, VISTAS_META, escapeHtml } from "../config.js";
import { actualizarParametrosEnEstado } from "../state.js";

const ICONO_INFO = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>`;
const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;
const ICONO_CHECK = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>`;

let avisoParams = null;

export function renderParametros(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "parametros");
  const rol = ROLES[state.rolActual];

  if (!rol?.puedeEditarParametros) {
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
          <strong>Acceso restringido para el rol ${escapeHtml(rol.nombre)}:</strong>
          la edición de parámetros de conciliación y validación está reservada exclusivamente a Sistemas (S-01).
        </div>
      </div>
    `;
    return;
  }

  const p = state.parametros;

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Exclusivo Sistemas (S-01)</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
    </section>

    <div class="alert alert-info">
      ${ICONO_INFO}
      <div class="alert-body">
        <strong>Gobernanza:</strong> Cambios autorizados por Gerencia de Finanzas. Al guardar, se re-evalúan automáticamente las reglas de conciliación (A5) y cobertura (A6).
      </div>
    </div>

    ${
      avisoParams
        ? `<div class="alert alert-verde">
            ${ICONO_CHECK}
            <div class="alert-body">${escapeHtml(avisoParams)}</div>
           </div>`
        : ""
    }

    <section class="card">
      <h2>Parámetros operativos vigentes</h2>
      <form id="form-parametros" class="form-grid-2">
        <div class="campo">
          <label for="param-ventana">Ventana de conciliación (± días)</label>
          <input type="number" id="param-ventana" min="0" max="30" step="1" value="${p.ventanaDias}" required />
          <small class="texto-suave">Valor base recomendado: ±3 días entre fecha bancaria y póliza ERP.</small>
        </div>

        <div class="campo">
          <label for="param-tolerancia">Tolerancia de centavos (MXN)</label>
          <input type="number" id="param-tolerancia" min="0" max="10" step="0.01" value="${p.toleranciaCentavos}" required />
          <small class="texto-suave">Aplicada en validación V2/V3 y cruce de importes R1–R3 (base: $0.01).</small>
        </div>

        <div class="campo">
          <label for="param-corte">Hora oficial de corte de cobertura</label>
          <input type="time" id="param-corte" value="${escapeHtml(p.horaCorte)}" required />
          <small class="texto-suave">Hora en la que el semáforo dispara alerta roja y correo (base: 09:30).</small>
        </div>

        <div class="campo">
          <label for="param-umbral">Umbral "sin movimiento" (horas)</label>
          <input type="number" id="param-umbral" min="12" max="168" step="1" value="${p.umbralSinMovimientoHoras}" required />
          <small class="texto-suave">Distingue en ámbar cuentas sin movimiento (ej. Santander ***05 a las 48 h).</small>
        </div>

        <div class="form-acciones">
          <button type="submit" class="btn btn-primario">Guardar y re-evaluar reglas</button>
          <button type="button" class="btn btn-secundario" id="btn-restaurar-params">Restaurar valores base</button>
        </div>
      </form>
    </section>
  `;

  container.querySelector("#form-parametros")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = actualizarParametrosEnEstado(state, {
      ventanaDias: container.querySelector("#param-ventana").value,
      toleranciaCentavos: container.querySelector("#param-tolerancia").value,
      horaCorte: container.querySelector("#param-corte").value,
      umbralSinMovimientoHoras: container.querySelector("#param-umbral").value,
    });
    if (res.ok) {
      avisoParams = `Parámetros guardados y motor re-evaluado: ${res.resumen.pctAuto}% automático (${res.resumen.conciliadosAuto}/${res.resumen.total}), ${res.resumen.diferencias} partida(s) en diferencias.`;
      ctx.rerender();
    }
  });

  container.querySelector("#btn-restaurar-params")?.addEventListener("click", () => {
    const res = actualizarParametrosEnEstado(state, PARAMETROS_DEFAULT);
    if (res.ok) {
      avisoParams = `Parámetros restaurados a valores base (±${PARAMETROS_DEFAULT.ventanaDias} días, corte ${PARAMETROS_DEFAULT.horaCorte}).`;
      ctx.rerender();
    }
  });
}
