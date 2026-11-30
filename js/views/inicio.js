/**
 * Pantalla 0: Inicio — "El proyecto en 1 minuto" (visible para todos los roles).
 */

import { ROLES, VISTAS_META, escapeHtml } from "../config.js";

const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;

export function renderInicio(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "inicio");
  const rol = ROLES[state.rolActual];

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Todos los roles</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
      <div class="vista-acciones">
        <button type="button" class="btn btn-primario" id="btn-iniciar-guia">
          Iniciar guía de demostración
        </button>
      </div>
    </section>

    <div class="grid-3">
      <article class="card">
        <span class="metric-label">Captura con retraso (ene–oct 2026)</span>
        <strong class="metric-value tabular">77.2%</strong>
        <p class="metric-desc">
          De los 22,210 movimientos importados al ERP entra con ≥ 1 día de atraso; en el sitio de Saldos alcanza 80.0% (máximo medido: 38 días).
        </p>
      </article>
      <article class="card">
        <span class="metric-label">Conciliación 100% manual</span>
        <strong class="metric-value tabular">21,689</strong>
        <p class="metric-desc">
          Partidas conciliadas a mano por 25 usuarios de CxC; el 25.1% tarda más de 7 días en quedar conciliado.
        </p>
      </article>
      <article class="card">
        <span class="metric-label">Duplicados omitidos y reproceso</span>
        <strong class="metric-value tabular">58,013</strong>
        <p class="metric-desc">
          Renglones duplicados omitidos por recargas, más 693 borradores atorados, 346 registros en 0/0 y 3 saldos corridos rotos reconstruidos por Sistemas.
        </p>
      </article>
    </div>

    <section class="card">
      <h2>Arquitectura propuesta: Ruta B (A1 a A6)</h2>
      <p class="texto-suave">
        Hoy la empresa carga los estados de cuenta en un sitio de saldos que detecta algunos errores, pero solo avisa y permite guardar. La Ruta B convierte esa validación en bloqueo (V2–V5) y deja ese sitio como la <strong>única puerta de entrada</strong> hacia el ERP Tesorería.
      </p>

      <div class="flujo-diagrama" role="region" aria-label="Diagrama de flujo To-Be A1 a A6">
        <div class="flujo-nodos">
          <div class="flujo-nodo">
            <span class="flujo-codigo">A1</span>
            <strong>Carga única</strong>
            <small>35 cuentas activas en Saldos</small>
          </div>
          <div class="flujo-conector" aria-hidden="true"></div>
          <div class="flujo-nodo">
            <span class="flujo-codigo">A2</span>
            <strong>Validación previa</strong>
            <small>V1–V5 + filtro V6 duplicados</small>
          </div>
          <div class="flujo-conector" aria-hidden="true"></div>
          <div class="flujo-nodo">
            <span class="flujo-codigo">A3</span>
            <strong>ID único y bitácora</strong>
            <small>Guardado en PostgreSQL</small>
          </div>
          <div class="flujo-conector" aria-hidden="true"></div>
          <div class="flujo-nodo">
            <span class="flujo-codigo">A4</span>
            <strong>Puente ordenado</strong>
            <small>Inserción ERP + saldo corrido</small>
          </div>
          <div class="flujo-conector" aria-hidden="true"></div>
          <div class="flujo-nodo">
            <span class="flujo-codigo">A5</span>
            <strong>Motor de reglas</strong>
            <small>~80% auto · ~20% bandeja CxC</small>
          </div>
          <div class="flujo-conector" aria-hidden="true"></div>
          <div class="flujo-nodo">
            <span class="flujo-codigo">A6</span>
            <strong>Semáforo y tablero</strong>
            <small>Corte 9:30 + KPIs (Power BI)</small>
          </div>
        </div>
        <div class="flujo-rechazo">
          ${ICONO_ALERTA}
          <div>
            <strong>Ruta de rechazo en A2:</strong> Si falla V1, V2 (saldo inicial), V3 (saldo final), V4 (fecha anterior al cierre) o V5 (0/0) aplica rechazo inmediato en pantalla, no guarda ni envía al ERP y registra el intento en bitácora (KPI6).
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Comparativo As-Is (situación actual) vs To-Be (Ruta B propuesta)</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Dimensión</th>
              <th>As-Is (hoy: doble captura manual)</th>
              <th>To-Be (Ruta B: fuente única y automatización)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Tiempo de ciclo</strong></td>
              <td>77.2% de los movimientos entra al ERP con ≥ 1 día de atraso; 25.1% tarda &gt; 7 días en conciliarse.</td>
              <td>Carga matutina antes de las 9:30 AM (meta ≤ 15% desfase) y conciliación automática del ~80% al cierre del corte.</td>
            </tr>
            <tr>
              <td><strong>2. Reprocesos y duplicidad</strong></td>
              <td>58,013 duplicados al re-subir archivos; 693 borradores atorados; 346 registros 0/0; 3 cuentas reconstruidas a mano.</td>
              <td>Candados previos V1–V5 bloquean errores en origen; V6 filtra duplicados por ID único y A4 ordena por fecha sin romper saldos.</td>
            </tr>
            <tr>
              <td><strong>3. Captura de datos</strong></td>
              <td>Doble captura manual cada mañana: en ERP Tesorería (SQL Server) y en Saldos (PostgreSQL).</td>
              <td>Captura única en Saldos (A1); carga manual en ERP Tesorería queda <strong>DESHABILITADA</strong> y el puente A4 sincroniza automático.</td>
            </tr>
            <tr>
              <td><strong>4. Tareas automatizadas</strong></td>
              <td>21,689 conciliaciones 100% manuales repartidas entre 25 usuarios de CxC.</td>
              <td>Motor de reglas R1–R4 en SQL Server concilia ~80% automático y protege empates (R3) enviando solo ~20% a Bandeja CxC.</td>
            </tr>
            <tr>
              <td><strong>5. Visibilidad para decidir</strong></td>
              <td>Sin semáforo oportuno de cuentas faltantes ni tablero diario unificado para Tesorería y Dirección.</td>
              <td>Semáforo de 35 cuentas con alerta 9:30 (Banorte primero) y tablero ejecutivo (en producción Power BI) con 6 KPIs y alertas.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>Accesos habilitados para tu rol actual: ${escapeHtml(rol.nombre)}</h2>
      <p class="texto-suave">${escapeHtml(rol.descripcion)}</p>
      <div class="chips-accesos">
        ${rol.rutas
          .filter((r) => r !== "inicio")
          .map((r) => {
            const m = VISTAS_META.find((v) => v.id === r);
            return `<button type="button" class="btn btn-secundario btn-sm" data-nav="${r}">${escapeHtml(m.numero + ". " + m.nombreCorto)}</button>`;
          })
          .join("")}
      </div>
    </section>
  `;

  container.querySelector("#btn-iniciar-guia")?.addEventListener("click", () => {
    ctx.abrirGuia();
  });

  container.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ctx.navegar(btn.getAttribute("data-nav"));
    });
  });
}
