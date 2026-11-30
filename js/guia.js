/**
 * Panel lateral "Guía paso a paso" para el profesor (PF-01 a PF-09).
 */

import { escapeHtml } from "./config.js";
import { CASOS_PRUEBA_DEF, exportarResultadosPruebasCsv } from "./state.js";

const ICONO_CERRAR = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>`;
const ICONO_CHECK = `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>`;

/**
 * Renderiza el contenido del panel lateral de la guía de demostración.
 */
export function renderGuiaPanel(container, state, { onNavegar, onCerrar }) {
  const cumplidos = CASOS_PRUEBA_DEF.filter((d) => state.pruebas[d.id]?.cumplido).length;
  const total = CASOS_PRUEBA_DEF.length;

  container.innerHTML = `
    <div class="guia-header">
      <div>
        <span class="badge badge-info">Modo evaluación</span>
        <h2>Guía paso a paso (PF-01 a PF-09)</h2>
      </div>
      <button type="button" class="btn btn-terciario btn-icono" id="btn-cerrar-guia" aria-label="Cerrar guía paso a paso">
        ${ICONO_CERRAR}
      </button>
    </div>

    <div class="guia-progreso">
      <div class="guia-progreso-texto">
        <span>Avance de validación</span>
        <strong class="tabular">${cumplidos} / ${total} completados</strong>
      </div>
      <div class="barra-progreso" role="progressbar" aria-valuenow="${cumplidos}" aria-valuemin="0" aria-valuemax="${total}">
        <div class="barra-progreso-fill" style="width: ${Math.round((cumplidos / total) * 100)}%"></div>
      </div>
    </div>

    <p class="guia-instruccion">
      Cada caso se marca automáticamente al ejecutarse el resultado esperado en el prototipo.
    </p>

    <ol class="guia-lista">
      ${CASOS_PRUEBA_DEF.map((def) => {
        const reg = state.pruebas[def.id] || { cumplido: false, resultadoObtenido: "Pendiente" };
        const claseEstado = reg.cumplido ? "guia-item cumplido" : "guia-item";
        return `
          <li class="${claseEstado}">
            <div class="guia-item-top">
              <span class="guia-check" aria-hidden="true">${reg.cumplido ? ICONO_CHECK : ""}</span>
              <div class="guia-item-info">
                <div class="guia-item-titulo">
                  <strong>${def.id}</strong> · ${escapeHtml(def.escenario)}
                </div>
                <div class="guia-item-esperado">
                  <strong>Esperado:</strong> ${escapeHtml(def.esperado)}
                </div>
                <div class="guia-item-obtenido ${reg.cumplido ? "texto-ok" : ""}">
                  <strong>Estado:</strong> ${escapeHtml(reg.resultadoObtenido)}
                  ${reg.fechaHora ? ` (${escapeHtml(reg.fechaHora)})` : ""}
                </div>
              </div>
            </div>
            <div class="guia-item-acciones">
              <button type="button" class="btn btn-terciario btn-xs" data-ir-ruta="${def.ruta}">
                Ir a pantalla
              </button>
            </div>
          </li>
        `;
      }).join("")}
    </ol>

    <div class="guia-footer">
      <button type="button" class="btn btn-primario btn-bloque" id="btn-descargar-pruebas-csv">
        Descargar resultados de pruebas (CSV)
      </button>
    </div>
  `;

  container.querySelector("#btn-cerrar-guia")?.addEventListener("click", onCerrar);
  container.querySelector("#btn-descargar-pruebas-csv")?.addEventListener("click", () => {
    exportarResultadosPruebasCsv(state);
  });

  container.querySelectorAll("[data-ir-ruta]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ruta = btn.getAttribute("data-ir-ruta");
      onNavegar(ruta);
    });
  });
}
