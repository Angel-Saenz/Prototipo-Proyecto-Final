/**
 * Motor de reglas de conciliación bancaria vs libros ERP (A5).
 * Ejecuta las reglas en orden estricto R1 -> R2 -> R3 -> R4.
 */

import { formatMoneda } from "./config.js";

/**
 * Calcula la diferencia absoluta en días entre dos fechas ISO YYYY-MM-DD.
 */
export function diferenciaDiasIso(fechaA, fechaB) {
  const msA = Date.parse(`${fechaA}T00:00:00Z`);
  const msB = Date.parse(`${fechaB}T00:00:00Z`);
  return Math.round(Math.abs(msA - msB) / 86400000);
}

/**
 * Normaliza referencias o RFCs para comparación insensible a espacios y mayúsculas.
 */
function normalizarClave(valor) {
  return String(valor || "").trim().toUpperCase();
}

/**
 * Verifica si un movimiento bancario coincide por referencia o RFC con una póliza.
 */
function coincideRefORfc(mov, pol) {
  const refM = normalizarClave(mov.referencia);
  const refP = normalizarClave(pol.referencia);
  const rfcM = normalizarClave(mov.rfc);
  const rfcP = normalizarClave(pol.rfc);

  const matchRef = Boolean(refM) && Boolean(refP) && refM === refP;
  const matchRfc = Boolean(rfcM) && Boolean(rfcP) && rfcM === rfcP;
  return { matchRef, matchRfc, coincide: matchRef || matchRfc };
}

/**
 * Ejecuta el motor de conciliación sobre los movimientos bancarios y pólizas del ERP.
 * Respeta conciliaciones manuales previas hechas por CxC.
 * @param {Array} movimientosBanco Movimientos bancarios del periodo.
 * @param {Array} polizasErp Pólizas / cobros en libros del ERP.
 * @param {object} parametros Parámetros activos (ventanaDias, toleranciaCentavos).
 * @returns {object} Movimientos actualizados y métricas resumidas de la ejecución.
 */
export function ejecutarMotorConciliacion(movimientosBanco, polizasErp, parametros) {
  const ventanaDias = Number(parametros?.ventanaDias ?? 3);
  const tolerancia = Number(parametros?.toleranciaCentavos ?? 0.01);

  // Clonar movimientos manteniendo intactas las resoluciones manuales previas de CxC
  const resultadoMovs = movimientosBanco.map((m) => ({ ...m }));
  const polizasUsadas = new Set();

  for (const m of resultadoMovs) {
    if (m.estatus === "Conciliado manual" && m.polizaId) {
      polizasUsadas.add(m.polizaId);
    }
  }

  let folioSeq = 1;
  const siguienteFolio = () => `CON-${String(folioSeq++).padStart(6, "0")}`;

  // Fase 1: Evaluar R1 (importe exacto + ref/RFC + fecha en ventana) para asegurar prioridad exacta
  for (const mov of resultadoMovs) {
    if (mov.estatus === "Conciliado manual") continue;

    const candidatasR1 = polizasErp.filter((pol) => {
      if (polizasUsadas.has(pol.id)) return false;
      if (pol.empresa !== mov.empresa) return false;
      const mismoImporte = Math.abs(pol.importe - mov.importe) <= tolerancia;
      const enVentana = diferenciaDiasIso(mov.fecha, pol.fecha) <= ventanaDias;
      return mismoImporte && enVentana && coincideRefORfc(mov, pol).coincide;
    });

    if (candidatasR1.length >= 1) {
      const elegida = candidatasR1[0];
      const matchInfo = coincideRefORfc(mov, elegida);
      polizasUsadas.add(elegida.id);
      mov.estatus = "Conciliado";
      mov.reglaAplicada = "R1";
      mov.folioConciliacion = siguienteFolio();
      mov.motivoDiferencia = null;
      mov.polizaId = elegida.id;
      mov.clienteAsignado = elegida.cliente;
      mov.rfcCliente = elegida.rfc;
      mov.candidatos = [elegida];
      mov.explicacion = `R1: Importe exacto + ${matchInfo.matchRef ? "referencia" : "RFC"} coincide + fecha ±${diferenciaDiasIso(mov.fecha, elegida.fecha)} d (≤ ±${ventanaDias} d).`;
    } else {
      // Limpiar estado previo automático para recalcular en Fase 2
      mov.estatus = "Pendiente";
      mov.reglaAplicada = null;
      mov.folioConciliacion = null;
      mov.motivoDiferencia = null;
      mov.polizaId = null;
      mov.candidatos = [];
      mov.explicacion = "";
    }
  }

  // Fase 2: Para los restantes, evaluar R2 -> R3 -> R4 en orden estricto
  for (const mov of resultadoMovs) {
    if (mov.estatus === "Conciliado" || mov.estatus === "Conciliado manual") continue;

    // Candidatos por importe exacto y ventana de fecha en la misma empresa
    const candidatosImporteVentana = polizasErp.filter((pol) => {
      if (polizasUsadas.has(pol.id)) return false;
      if (pol.empresa !== mov.empresa) return false;
      const mismoImporte = Math.abs(pol.importe - mov.importe) <= tolerancia;
      const enVentana = diferenciaDiasIso(mov.fecha, pol.fecha) <= ventanaDias;
      return mismoImporte && enVentana;
    });

    // R2: importe exacto + fecha en ventana, sin referencia ni RFC, con UN solo candidato
    const sinRefNiRfc = !normalizarClave(mov.referencia) && !normalizarClave(mov.rfc);
    if (candidatosImporteVentana.length === 1 && sinRefNiRfc) {
      const unica = candidatosImporteVentana[0];
      polizasUsadas.add(unica.id);
      mov.estatus = "Conciliado";
      mov.reglaAplicada = "R2";
      mov.folioConciliacion = siguienteFolio();
      mov.motivoDiferencia = null;
      mov.polizaId = unica.id;
      mov.clienteAsignado = unica.cliente;
      mov.rfcCliente = unica.rfc;
      mov.candidatos = [unica];
      mov.explicacion = `R2: Importe exacto y fecha dentro de ±${ventanaDias} d con candidato único (${unica.cliente}).`;
      continue;
    }

    // R3: dos o más candidatos con el mismo importe -> NUNCA concilia solo
    if (candidatosImporteVentana.length >= 2) {
      mov.estatus = "Diferencia";
      mov.reglaAplicada = "R3";
      mov.folioConciliacion = null;
      mov.motivoDiferencia =
        candidatosImporteVentana.length === 2
          ? "Empate de importe entre 2 clientes"
          : `Empate de importe entre ${candidatosImporteVentana.length} clientes`;
      mov.candidatos = candidatosImporteVentana;
      mov.explicacion = `R3: Se encontraron ${candidatosImporteVentana.length} pólizas con el mismo importe; por acuerdo con CxC (09-nov-2026) no se concilia automático.`;
      continue;
    }

    // R4: Sin candidato válido en R1–R3 -> clasificar motivo de diferencia
    const candidatoFueraVentana = polizasErp.find((pol) => {
      if (polizasUsadas.has(pol.id)) return false;
      if (pol.empresa !== mov.empresa) return false;
      const mismoImporte = Math.abs(pol.importe - mov.importe) <= tolerancia;
      const dias = diferenciaDiasIso(mov.fecha, pol.fecha);
      return mismoImporte && dias > ventanaDias && coincideRefORfc(mov, pol).coincide;
    });

    if (candidatoFueraVentana) {
      const dias = diferenciaDiasIso(mov.fecha, candidatoFueraVentana.fecha);
      mov.estatus = "Diferencia";
      mov.reglaAplicada = "R4";
      mov.motivoDiferencia = `Fecha fuera de ventana ±${ventanaDias} días`;
      mov.candidatos = [candidatoFueraVentana];
      mov.explicacion = `R4: Importe y referencia coinciden con ${candidatoFueraVentana.cliente}, pero el desfase es de ${dias} días (> ±${ventanaDias} días).`;
      continue;
    }

    const candidatoParcial = polizasErp.find((pol) => {
      if (polizasUsadas.has(pol.id)) return false;
      if (pol.empresa !== mov.empresa) return false;
      const enVentana = diferenciaDiasIso(mov.fecha, pol.fecha) <= ventanaDias;
      const diffImporte = Math.abs(pol.importe - mov.importe) > tolerancia;
      return enVentana && diffImporte && coincideRefORfc(mov, pol).matchRef;
    });

    if (candidatoParcial) {
      const diferencia = Math.abs(candidatoParcial.importe - mov.importe);
      mov.estatus = "Diferencia";
      mov.reglaAplicada = "R4";
      mov.motivoDiferencia = `Pago parcial (diferencia de ${formatMoneda(diferencia)})`;
      mov.candidatos = [candidatoParcial];
      mov.explicacion = `R4: Coincide referencia con ${candidatoParcial.cliente}, pero la póliza es por ${formatMoneda(candidatoParcial.importe)} (diferencia ${formatMoneda(diferencia)}).`;
      continue;
    }

    // Por defecto: sin referencia ni RFC ni candidato identificable
    mov.estatus = "Diferencia";
    mov.reglaAplicada = "R4";
    mov.motivoDiferencia = "Sin referencia ni RFC";
    mov.candidatos = polizasErp
      .filter((pol) => !polizasUsadas.has(pol.id) && pol.empresa === mov.empresa)
      .slice(0, 5);
    mov.explicacion = "R4: El depósito carece de referencia y RFC identificable para cruzar contra libros.";
  }

  const total = resultadoMovs.length;
  const conciliadosAuto = resultadoMovs.filter((m) => m.estatus === "Conciliado").length;
  const conciliadosManual = resultadoMovs.filter((m) => m.estatus === "Conciliado manual").length;
  const diferencias = resultadoMovs.filter((m) => m.estatus === "Diferencia").length;

  return {
    movimientos: resultadoMovs,
    resumen: {
      total,
      conciliadosAuto,
      conciliadosManual,
      conciliadosTotal: conciliadosAuto + conciliadosManual,
      diferencias,
      pctAuto: total > 0 ? Number(((conciliadosAuto / total) * 100).toFixed(1)) : 0,
      pctTotalConciliado: total > 0 ? Number((((conciliadosAuto + conciliadosManual) / total) * 100).toFixed(1)) : 0,
    },
  };
}
