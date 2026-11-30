/**
 * Pantalla 1: Carga multibanco y validación previa (A1, A2, A3).
 * Roles permitidos: Tesorería (T-01), Capturista (T-02), Sistemas (S-01).
 */

import {
  EMPRESAS,
  ROLES,
  VISTAS_META,
  escapeHtml,
  formatMoneda,
  getNombreEmpresa,
} from "../config.js";
import {
  guardarCargaValidada,
  prevalidarArchivoEnEstado,
  registrarRechazoValidacion,
} from "../state.js";

const ICONO_CHECK = `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>`;
const ICONO_CRUZ = `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>`;
const ICONO_ALERTA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`;
const ICONO_ARCHIVO = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></svg>`;

const ICONO_SUBIR = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>`;

const EJEMPLOS_CSV = [
  {
    id: "ok",
    archivo: "ok_banorte_14.csv",
    etiqueta: "a) ok_banorte_14.csv (cuadra y se guarda)",
    ruta: "./samples/ok_banorte_14.csv",
    cuentaId: "BNT-14",
  },
  {
    id: "saldo_roto",
    archivo: "saldo_roto_banorte_14.csv",
    etiqueta: "b) saldo_roto_banorte_14.csv (falla V3)",
    ruta: "./samples/saldo_roto_banorte_14.csv",
    cuentaId: "BNT-14",
  },
  {
    id: "fecha_atrasada",
    archivo: "fecha_atrasada_scotia_02.csv",
    etiqueta: "c) fecha_atrasada_scotia_02.csv (falla V4)",
    ruta: "./samples/fecha_atrasada_scotia_02.csv",
    cuentaId: "SCT-02",
  },
  {
    id: "recarga",
    archivo: "recarga_cierre_banorte_14.csv",
    etiqueta: "d) recarga_cierre_banorte_14.csv (+3 nuevos, V6 filtra 6)",
    ruta: "./samples/recarga_cierre_banorte_14.csv",
    cuentaId: "BNT-14",
  },
];

let estadoVistaCarga = {
  empresa: "Sierra",
  banco: "Banorte",
  cuentaId: "BNT-14",
  nombreArchivoElegido: "",
  resultado: null,
  avisoGuardado: null,
};

export function renderCargar(container, state, ctx) {
  const meta = VISTAS_META.find((v) => v.id === "cargar");
  const rol = ROLES[state.rolActual];

  if (!rol?.puedeCargar) {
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
          este perfil es de consulta / revisión y no tiene permisos para cargar estados de cuenta bancarios.
        </div>
      </div>
    `;
    return;
  }

  if (ctx.queryParams?.cuenta) {
    const cSolicitada = state.cuentas.find((c) => c.id === ctx.queryParams.cuenta);
    if (cSolicitada) {
      estadoVistaCarga.empresa = cSolicitada.empresa;
      estadoVistaCarga.banco = cSolicitada.banco;
      estadoVistaCarga.cuentaId = cSolicitada.id;
      estadoVistaCarga.resultado = null;
      estadoVistaCarga.avisoGuardado = null;
    }
  }

  const cuentasEmpresa = state.cuentas.filter((c) => c.empresa === estadoVistaCarga.empresa);
  const bancosDisponibles = [...new Set(cuentasEmpresa.map((c) => c.banco))];
  if (!bancosDisponibles.includes(estadoVistaCarga.banco)) {
    estadoVistaCarga.banco = bancosDisponibles[0] || "";
  }
  const cuentasBanco = cuentasEmpresa.filter((c) => c.banco === estadoVistaCarga.banco);
  if (!cuentasBanco.some((c) => c.id === estadoVistaCarga.cuentaId)) {
    estadoVistaCarga.cuentaId = cuentasBanco[0]?.id || "";
  }
  const cuentaActiva = state.cuentas.find((c) => c.id === estadoVistaCarga.cuentaId);

  const res = estadoVistaCarga.resultado;
  const mostrarBotonPendiente31 = cuentaActiva?.id === "BNT-31" && !cuentaActiva.cargadaHoy;

  container.innerHTML = `
    <section class="vista-header">
      <div>
        <span class="vista-kicker">Pantalla ${meta.numero} · Roles: Tesorería y Capturista</span>
        <h1>${escapeHtml(meta.titulo)}</h1>
        <p class="vista-subtitulo">${escapeHtml(meta.punto)}</p>
      </div>
    </section>

    <div class="grid-2-desigual">
      <section class="card">
        <h2>1. Selección de cuenta (catálogo cerrado de 35 activas)</h2>
        <div class="form-grid-3">
          <div class="campo">
            <label for="sel-carga-empresa">Empresa</label>
            <select id="sel-carga-empresa">
              ${EMPRESAS.map(
                (emp) =>
                  `<option value="${escapeHtml(emp)}" ${emp === estadoVistaCarga.empresa ? "selected" : ""}>${escapeHtml(getNombreEmpresa(emp))}</option>`
              ).join("")}
            </select>
          </div>
          <div class="campo">
            <label for="sel-carga-banco">Banco</label>
            <select id="sel-carga-banco">
              ${bancosDisponibles
                .map(
                  (b) =>
                    `<option value="${escapeHtml(b)}" ${b === estadoVistaCarga.banco ? "selected" : ""}>${escapeHtml(b)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="campo">
            <label for="sel-carga-cuenta">Cuenta activa</label>
            <select id="sel-carga-cuenta">
              ${cuentasBanco
                .map(
                  (c) =>
                    `<option value="${escapeHtml(c.id)}" ${c.id === estadoVistaCarga.cuentaId ? "selected" : ""}>${escapeHtml(c.mascara)}${c.cargadaHoy ? "" : " (Pendiente)"}</option>`
                )
                .join("")}
            </select>
          </div>
        </div>

        ${
          cuentaActiva
            ? `
          <div class="info-cuenta-box">
            <div><span>Cuenta:</span> <strong>${escapeHtml(cuentaActiva.mascara)}</strong></div>
            <div><span>Cierre anterior:</span> <strong class="tabular">${formatMoneda(cuentaActiva.saldoCierreAnterior)}</strong></div>
            <div><span>Último cierre confirmado:</span> <strong class="tabular">${escapeHtml(cuentaActiva.ultimoCierreConfirmado)}</strong></div>
            <div><span>Estatus hoy:</span> <strong>${cuentaActiva.cargadaHoy ? `Cargada (${cuentaActiva.horaCarga})` : "Pendiente"}</strong></div>
          </div>
        `
            : ""
        }

        <hr class="divisor" />

        <h2>2. Cargar archivo CSV</h2>
        <div class="campo">
          <span class="ejemplos-titulo">Subir archivo CSV propio (metadatos en fila 1 + movimientos)</span>
          <div class="dropzone-wrap">
            <input type="file" id="input-csv-archivo" accept=".csv,text/csv" class="sr-only-input" />
            <label for="input-csv-archivo" class="dropzone-csv" id="dropzone-csv">
              ${ICONO_SUBIR}
              <span class="dropzone-titulo">Arrastra un CSV o haz clic para elegirlo</span>
              <span class="dropzone-archivo">${
                estadoVistaCarga.nombreArchivoElegido
                  ? `Archivo elegido: ${escapeHtml(estadoVistaCarga.nombreArchivoElegido)}`
                  : "Ningún archivo elegido (.csv)"
              }</span>
            </label>
          </div>
        </div>

        <div class="ejemplos-box">
          <span class="ejemplos-titulo">O usar archivo de ejemplo (/samples):</span>
          <div class="ejemplos-botones">
            ${EJEMPLOS_CSV.map(
              (ej) =>
                `<button type="button" class="btn btn-secundario btn-sm" data-ejemplo="${ej.id}">${escapeHtml(ej.etiqueta)}</button>`
            ).join("")}
            ${
              mostrarBotonPendiente31
                ? `<button type="button" class="btn btn-ambar btn-sm" id="btn-simular-bnt31">Cargar corte válido simulado de Banorte ***31 (resuelve alerta roja)</button>`
                : ""
            }
          </div>
        </div>
      </section>

      <section class="card">
        <h2>3. Resultado de validación previa (V1–V6)</h2>
        ${
          estadoVistaCarga.avisoGuardado
            ? `
          <div class="alert alert-verde">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>
            <div class="alert-body">
              <strong>Carga guardada como "Aplicada":</strong> Folio <strong class="tabular">${escapeHtml(estadoVistaCarga.avisoGuardado.folioCarga)}</strong> ·
              ${estadoVistaCarga.avisoGuardado.movimientos.length} movimiento(s) nuevo(s),
              ${estadoVistaCarga.avisoGuardado.duplicadosOmitidos} duplicado(s) omitido(s).
              <div class="alert-acciones">
                ${
                  rol.puedeEnviarErp
                    ? `<button type="button" class="btn btn-primario btn-sm" id="btn-ir-puente">Ir al Puente al ERP (A4)</button>`
                    : `<span class="texto-suave">Lista en cola para que Capturista (T-02) o Sistemas (S-01) la envíe al ERP.</span>`
                }
                <button type="button" class="btn btn-secundario btn-sm" id="btn-ir-cobertura">Ver Semáforo de Cobertura</button>
              </div>
            </div>
          </div>
        `
            : ""
        }

        ${renderResultadoValidacion(res, state)}
      </section>
    </div>
  `;

  container.querySelector("#sel-carga-empresa")?.addEventListener("change", (e) => {
    estadoVistaCarga.empresa = e.target.value;
    estadoVistaCarga.resultado = null;
    estadoVistaCarga.avisoGuardado = null;
    ctx.rerender();
  });

  container.querySelector("#sel-carga-banco")?.addEventListener("change", (e) => {
    estadoVistaCarga.banco = e.target.value;
    estadoVistaCarga.resultado = null;
    estadoVistaCarga.avisoGuardado = null;
    ctx.rerender();
  });

  container.querySelector("#sel-carga-cuenta")?.addEventListener("change", (e) => {
    estadoVistaCarga.cuentaId = e.target.value;
    estadoVistaCarga.resultado = null;
    estadoVistaCarga.avisoGuardado = null;
    ctx.rerender();
  });

  const inputCsv = container.querySelector("#input-csv-archivo");
  const dropzone = container.querySelector("#dropzone-csv");

  const manejarArchivoLocal = async (file) => {
    if (!file) return;
    const texto = await file.text();
    procesarCsvSeleccionado(texto, file.name, estadoVistaCarga.cuentaId, state, ctx);
  };

  inputCsv?.addEventListener("change", (e) => {
    manejarArchivoLocal(e.target.files?.[0]);
  });

  if (dropzone) {
    ["dragenter", "dragover"].forEach((evName) => {
      dropzone.addEventListener(evName, (e) => {
        e.preventDefault();
        dropzone.classList.add("drag-over");
      });
    });
    ["dragleave", "drop"].forEach((evName) => {
      dropzone.addEventListener(evName, (e) => {
        e.preventDefault();
        dropzone.classList.remove("drag-over");
      });
    });
    dropzone.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      manejarArchivoLocal(file);
    });
  }

  container.querySelectorAll("[data-ejemplo]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-ejemplo");
      const ej = EJEMPLOS_CSV.find((x) => x.id === id);
      if (!ej) return;

      const cuentaEj = state.cuentas.find((c) => c.id === ej.cuentaId);
      if (cuentaEj) {
        estadoVistaCarga.empresa = cuentaEj.empresa;
        estadoVistaCarga.banco = cuentaEj.banco;
        estadoVistaCarga.cuentaId = cuentaEj.id;
      }

      try {
        const resp = await fetch(ej.ruta);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const texto = await resp.text();
        procesarCsvSeleccionado(texto, ej.archivo, ej.cuentaId, state, ctx);
      } catch (err) {
        estadoVistaCarga.resultado = {
          aprobada: false,
          nombreArchivo: ej.archivo,
          errorFormato: `No se pudo leer ${ej.ruta} (${err.message}). Verifica ejecutar mediante servidor HTTP (no file://).`,
          reglas: [],
          movimientosNuevos: [],
          movimientosDuplicados: [],
          movimientosTotales: [],
        };
        ctx.rerender();
      }
    });
  });

  container.querySelector("#btn-simular-bnt31")?.addEventListener("click", () => {
    const csvSimulado = [
      "cuenta,Banorte ***31,saldo_inicial,148500.00,saldo_final,176900.00",
      "fecha,descripcion,referencia,cargo,abono",
      "2026-11-25,SPEI RECIBIDO REFACCIONARIA VALLE,REF-3101,0,22400.00",
      "2026-11-25,DEPOSITO CLIENTE INDUSTRIAL,REF-3102,0,10500.00",
      "2026-11-25,PAGO COMISION BANCARIA,COM-310,4500.00,0",
    ].join("\n");
    procesarCsvSeleccionado(csvSimulado, "banorte_31_cierre_25nov.csv", "BNT-31", state, ctx);
  });

  container.querySelector("#btn-guardar-carga")?.addEventListener("click", () => {
    if (!estadoVistaCarga.resultado?.aprobada) return;
    const guardado = guardarCargaValidada(state, estadoVistaCarga.resultado);
    if (guardado.ok) {
      estadoVistaCarga.avisoGuardado = guardado.carga;
      estadoVistaCarga.resultado = null;
      ctx.rerender();
    }
  });

  container.querySelector("#btn-ir-puente")?.addEventListener("click", () => ctx.navegar("puente"));
  container.querySelector("#btn-ir-cobertura")?.addEventListener("click", () => ctx.navegar("cobertura"));
}

function procesarCsvSeleccionado(csvTexto, nombreArchivo, cuentaId, state, ctx) {
  estadoVistaCarga.avisoGuardado = null;
  estadoVistaCarga.nombreArchivoElegido = nombreArchivo || "";
  const resultado = prevalidarArchivoEnEstado(state, {
    csvTexto,
    nombreArchivo,
    cuentaSeleccionadaId: cuentaId,
  });

  estadoVistaCarga.resultado = resultado;

  if (!resultado.aprobada) {
    registrarRechazoValidacion(state, resultado);
  }

  ctx.rerender();
}

function renderResultadoValidacion(res, state) {
  if (!res) {
    return `
      <div class="empty-state">
        ${ICONO_ARCHIVO}
        <p>Selecciona un archivo CSV o usa uno de los 4 ejemplos de <code>/samples</code> para ejecutar las reglas V1–V6.</p>
      </div>
    `;
  }

  if (res.errorFormato) {
    return `
      <div class="alert alert-rojo">
        ${ICONO_ALERTA}
        <div class="alert-body">
          <strong>RECHAZO POR FORMATO (${escapeHtml(res.nombreArchivo)}):</strong>
          ${escapeHtml(res.errorFormato)}
        </div>
      </div>
    `;
  }

  const yaCargadoTodo = res.aprobada && res.movimientosNuevos.length === 0;
  const esRecargaSinPrevio =
    res.nombreArchivo?.toLowerCase().includes("recarga_cierre_banorte_14") &&
    res.movimientosDuplicados.length === 0 &&
    state.idsMovimientosUnicos.length === 0;

  return `
    <div class="resumen-archivo">
      <div><span>Archivo:</span> <strong>${escapeHtml(res.nombreArchivo)}</strong></div>
      <div><span>Saldo inicial:</span> <strong class="tabular">${formatMoneda(res.meta.saldoInicial)}</strong></div>
      <div><span>Abonos / Cargos:</span> <strong class="tabular">+${formatMoneda(res.totalAbonos)} / −${formatMoneda(res.totalCargos)}</strong></div>
      <div><span>Saldo final declarado:</span> <strong class="tabular">${formatMoneda(res.meta.saldoFinal)}</strong></div>
    </div>

    ${
      res.aprobada
        ? `<div class="alert alert-verde">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>
            <div class="alert-body">
              <strong>VALIDACIÓN APROBADA (V1–V5):</strong>
              ${res.movimientosNuevos.length} movimiento(s) nuevo(s) listo(s) para guardar y
              ${res.movimientosDuplicados.length} duplicado(s) omitido(s) por V6.
            </div>
           </div>`
        : `<div class="alert alert-rojo" role="alert">
            ${ICONO_ALERTA}
            <div class="alert-body">
              <strong>${escapeHtml(res.mensajeRechazo)}</strong>
            </div>
           </div>`
    }

    ${
      esRecargaSinPrevio
        ? `<div class="alert alert-ambar">
            ${ICONO_ALERTA}
            <div class="alert-body">
              <strong>Nota de demostración (PF-04):</strong> Aún no has cargado <code>ok_banorte_14.csv</code> (PF-01). Si deseas ver el filtro de 6 duplicados + 3 nuevos, carga primero el ejemplo (a) o haz clic en "Reiniciar demo".
            </div>
           </div>`
        : ""
    }

    <ul class="checklist-reglas">
      ${res.reglas
        .map(
          (r) => `
        <li class="regla-item ${r.ok ? "ok" : "fail"}">
          <span class="regla-icono-circulo" aria-hidden="true">${r.ok ? ICONO_CHECK : ICONO_CRUZ}</span>
          <div>
            <strong>${escapeHtml(r.codigo)} · ${escapeHtml(r.nombre)}</strong>
            <p>${escapeHtml(r.detalle)}</p>
          </div>
        </li>
      `
        )
        .join("")}
    </ul>

    <div class="table-wrap table-compacta">
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Descripción</th>
            <th>Referencia</th>
            <th class="num">Cargo</th>
            <th class="num">Abono</th>
            <th>Estatus V6</th>
          </tr>
        </thead>
        <tbody>
          ${res.movimientosTotales
            .map(
              (m) => `
            <tr class="${m.esDuplicado ? "fila-duplicada" : ""}">
              <td class="tabular">${escapeHtml(m.fecha)}</td>
              <td>${escapeHtml(m.descripcion)}</td>
              <td><code>${escapeHtml(m.referencia || "SINREF")}</code></td>
              <td class="num">${m.cargo > 0 ? formatMoneda(m.cargo) : "—"}</td>
              <td class="num">${m.abono > 0 ? formatMoneda(m.abono) : "—"}</td>
              <td>
                ${
                  m.esDuplicado
                    ? '<span class="badge badge-ambar">Duplicado omitido</span>'
                    : '<span class="badge badge-verde">Nuevo</span>'
                }
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>

    ${
      res.aprobada
        ? `<div class="acciones-finales">
            <button type="button" class="btn btn-primario" id="btn-guardar-carga" ${yaCargadoTodo ? "disabled" : ""}>
              ${yaCargadoTodo ? "Todos los movimientos ya estaban cargados" : `Guardar carga (${res.movimientosNuevos.length} nuevos) y habilitar ERP`}
            </button>
           </div>`
        : ""
    }
  `;
}
