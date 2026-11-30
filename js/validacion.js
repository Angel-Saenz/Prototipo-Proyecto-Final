/**
 * Módulo puro de parseo CSV y validación previa (A2 y A3).
 * Implementa las reglas V1 a V6 antes de permitir guardar o enviar al ERP.
 */

import { FECHA_OPERATIVA, formatMoneda } from "./config.js";

/**
 * Parsea un texto CSV usando PapaParse 5.4.1 si está disponible en navegador,
 * o un parser lineal básico para ejecución aislada de pruebas.
 * @param {string} csvTexto Contenido crudo del CSV.
 * @returns {string[][]} Filas parseadas sin líneas completamente vacías.
 */
export function parsearCsvCrudo(csvTexto) {
  const textoLimpio = String(csvTexto || "").replace(/^\uFEFF/, "").trim();
  if (!textoLimpio) return [];

  if (typeof globalThis.Papa !== "undefined" && globalThis.Papa?.parse) {
    const res = globalThis.Papa.parse(textoLimpio, {
      skipEmptyLines: "greedy",
    });
    return (res.data || []).map((fila) => fila.map((celda) => String(celda ?? "").trim()));
  }

  return textoLimpio
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => linea.split(",").map((c) => c.trim()));
}

/**
 * Extrae metadatos de la fila 1:
 * cuenta,<mascara>,saldo_inicial,<num>,saldo_final,<num>
 */
function parsearMetadatosFila(fila) {
  if (!fila || fila.length < 6) {
    return { valido: false, error: "La primera fila debe contener: cuenta,<mascara>,saldo_inicial,<monto>,saldo_final,<monto>." };
  }
  const mapa = {};
  for (let i = 0; i + 1 < fila.length; i += 2) {
    const clave = String(fila[i] || "").toLowerCase().trim();
    mapa[clave] = String(fila[i + 1] ?? "").trim();
  }

  const cuentaMascara = mapa.cuenta || "";
  const saldoInicial = Number(mapa.saldo_inicial);
  const saldoFinal = Number(mapa.saldo_final);

  if (!cuentaMascara || Number.isNaN(saldoInicial) || Number.isNaN(saldoFinal)) {
    return {
      valido: false,
      error: "Metadatos incompletos en fila 1. Verifica cuenta, saldo_inicial y saldo_final numéricos.",
    };
  }

  return {
    valido: true,
    cuentaMascara,
    saldoInicial: Number(saldoInicial.toFixed(2)),
    saldoFinal: Number(saldoFinal.toFixed(2)),
  };
}

/**
 * Valida el formato de fecha ISO YYYY-MM-DD.
 */
function esFechaIsoValida(fecha) {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(`${fecha}T00:00:00Z`));
}

/**
 * Genera el ID único de movimiento según V6:
 * cuenta|fecha|importe|referencia|secuencia
 */
export function construirIdUnicoMovimiento(cuentaId, mov, secuencia) {
  const tipo = mov.abono > 0 ? "A" : "C";
  const monto = mov.abono > 0 ? mov.abono : mov.cargo;
  const refNorm = (mov.referencia || "SINREF").toUpperCase().replace(/\s+/g, "_");
  return `${cuentaId}|${mov.fecha}|${tipo}${monto.toFixed(2)}|${refNorm}|${secuencia}`;
}

/**
 * Ejecuta las reglas V1–V6 sobre un CSV bancario.
 * @param {object} opciones
 * @param {string} opciones.csvTexto Contenido del archivo CSV.
 * @param {string} opciones.nombreArchivo Nombre del archivo subido.
 * @param {string|null} opciones.cuentaSeleccionadaId ID de cuenta elegida en UI (opcional).
 * @param {Array} opciones.cuentasCatalogo Catálogo de 35 cuentas activas.
 * @param {Set<string>} opciones.idsExistentes Set con IDs únicos ya guardados.
 * @param {object} opciones.parametros Parámetros activos (toleranciaCentavos, etc.).
 * @param {string} [opciones.fechaOperativa] Fecha operativa actual (YYYY-MM-DD).
 * @returns {object} Resultado estructurado con checklist V1..V6, movimientos nuevos y duplicados.
 */
export function validarArchivoBancario({
  csvTexto,
  nombreArchivo,
  cuentaSeleccionadaId = null,
  cuentasCatalogo = [],
  idsExistentes = new Set(),
  parametros = { toleranciaCentavos: 0.01 },
  fechaOperativa = FECHA_OPERATIVA,
}) {
  const filas = parsearCsvCrudo(csvTexto);
  const tolerancia = Number(parametros?.toleranciaCentavos ?? 0.01);

  if (filas.length < 3) {
    return {
      aprobada: false,
      nombreArchivo,
      errorFormato: "El archivo debe tener fila de metadatos, encabezado (fecha,descripcion,referencia,cargo,abono) y al menos un movimiento.",
      reglas: [],
      movimientosNuevos: [],
      movimientosDuplicados: [],
      movimientosTotales: [],
    };
  }

  const meta = parsearMetadatosFila(filas[0]);
  if (!meta.valido) {
    return {
      aprobada: false,
      nombreArchivo,
      errorFormato: meta.error,
      reglas: [],
      movimientosNuevos: [],
      movimientosDuplicados: [],
      movimientosTotales: [],
    };
  }

  const encabezados = filas[1].map((h) => h.toLowerCase());
  const idxFecha = encabezados.indexOf("fecha");
  const idxDesc = encabezados.indexOf("descripcion");
  const idxRef = encabezados.indexOf("referencia");
  const idxCargo = encabezados.indexOf("cargo");
  const idxAbono = encabezados.indexOf("abono");

  if ([idxFecha, idxDesc, idxRef, idxCargo, idxAbono].some((idx) => idx === -1)) {
    return {
      aprobada: false,
      nombreArchivo,
      errorFormato: "Encabezados inválidos en fila 2. Se espera: fecha,descripcion,referencia,cargo,abono.",
      reglas: [],
      movimientosNuevos: [],
      movimientosDuplicados: [],
      movimientosTotales: [],
    };
  }

  // Parseo de movimientos
  const movimientos = [];
  for (let i = 2; i < filas.length; i++) {
    const f = filas[i];
    const fecha = String(f[idxFecha] || "").trim();
    const descripcion = String(f[idxDesc] || "").trim();
    const referencia = String(f[idxRef] || "").trim();
    const cargo = Number(String(f[idxCargo] || "0").replace(/,/g, ""));
    const abono = Number(String(f[idxAbono] || "0").replace(/,/g, ""));

    movimientos.push({
      linea: i + 1,
      fecha,
      descripcion,
      referencia,
      cargo: Number.isNaN(cargo) ? NaN : Number(cargo.toFixed(2)),
      abono: Number.isNaN(abono) ? NaN : Number(abono.toFixed(2)),
    });
  }

  // V1: La cuenta existe en el catálogo activo
  const cuentaArchivo = cuentasCatalogo.find(
    (c) => c.mascara.toLowerCase() === meta.cuentaMascara.toLowerCase()
  );
  const cuentaObjetivo = cuentaArchivo || cuentasCatalogo.find((c) => c.id === cuentaSeleccionadaId) || null;
  const coincideSelector =
    !cuentaSeleccionadaId || !cuentaArchivo || cuentaArchivo.id === cuentaSeleccionadaId;

  const v1Ok = Boolean(cuentaArchivo) && coincideSelector;
  const v1Detalle = !cuentaArchivo
    ? `La cuenta "${meta.cuentaMascara}" no existe en el catálogo cerrado de 35 cuentas activas.`
    : !coincideSelector
      ? `El archivo corresponde a ${cuentaArchivo.mascara}, distinta a la cuenta seleccionada en pantalla.`
      : `Cuenta activa identificada: ${cuentaArchivo.mascara} (${cuentaArchivo.empresa}).`;

  // V2: Saldo inicial del archivo = saldo de cierre anterior de esa cuenta
  let v2Ok = false;
  let v2Detalle = "No verificable sin cuenta válida en catálogo.";
  if (cuentaArchivo) {
    const diffInicial = Math.abs(meta.saldoInicial - cuentaArchivo.saldoCierreAnterior);
    v2Ok = diffInicial <= tolerancia;
    v2Detalle = v2Ok
      ? `Saldo inicial (${formatMoneda(meta.saldoInicial)}) coincide con el cierre anterior (${formatMoneda(cuentaArchivo.saldoCierreAnterior)}).`
      : `Discrepancia en saldo inicial: archivo trae ${formatMoneda(meta.saldoInicial)} vs cierre anterior ${formatMoneda(cuentaArchivo.saldoCierreAnterior)}.`;
  }

  // V3: Saldo inicial + abonos - cargos = saldo final del archivo (tolerancia ±param)
  const totalAbonos = movimientos.reduce((acc, m) => acc + (Number.isNaN(m.abono) ? 0 : m.abono), 0);
  const totalCargos = movimientos.reduce((acc, m) => acc + (Number.isNaN(m.cargo) ? 0 : m.cargo), 0);
  const saldoCalculado = Number((meta.saldoInicial + totalAbonos - totalCargos).toFixed(2));
  const diferenciaSaldo = Number((saldoCalculado - meta.saldoFinal).toFixed(2));
  const v3Ok = Math.abs(diferenciaSaldo) <= tolerancia;
  const v3Detalle = v3Ok
    ? `Cuadre aritmético exacto: ${formatMoneda(meta.saldoInicial)} + ${formatMoneda(totalAbonos)} − ${formatMoneda(totalCargos)} = ${formatMoneda(saldoCalculado)}.`
    : `Los movimientos suman ${formatMoneda(saldoCalculado)}, pero el archivo declara saldo final ${formatMoneda(meta.saldoFinal)} (diferencia ${formatMoneda(diferenciaSaldo)}).`;

  // V4: Ninguna fecha futura ni anterior al último cierre confirmado de la cuenta
  const fechasInvalidas = [];
  for (const m of movimientos) {
    if (!esFechaIsoValida(m.fecha)) {
      fechasInvalidas.push(`Fila ${m.linea}: fecha inválida "${m.fecha}"`);
    } else if (m.fecha > fechaOperativa) {
      fechasInvalidas.push(`Fila ${m.linea}: fecha futura ${m.fecha} (> ${fechaOperativa})`);
    } else if (cuentaArchivo && m.fecha < cuentaArchivo.ultimoCierreConfirmado) {
      fechasInvalidas.push(
        `Fila ${m.linea}: fecha ${m.fecha} anterior al último cierre confirmado (${cuentaArchivo.ultimoCierreConfirmado})`
      );
    }
  }
  const v4Ok = fechasInvalidas.length === 0;
  const v4Detalle = v4Ok
    ? `Todas las fechas están entre el cierre confirmado (${cuentaArchivo?.ultimoCierreConfirmado || "N/D"}) y ${fechaOperativa}.`
    : `Movimiento(s) fuera de periodo permitido: ${fechasInvalidas.join("; ")}.`;

  // V5: Importe > 0 en cada movimiento (impide registros 0/0)
  const movimientosCero = [];
  for (const m of movimientos) {
    const cargoVal = Number.isNaN(m.cargo) ? -1 : m.cargo;
    const abonoVal = Number.isNaN(m.abono) ? -1 : m.abono;
    const tieneUnoPositivo =
      (cargoVal > 0 && abonoVal === 0) || (abonoVal > 0 && cargoVal === 0);
    if (!tieneUnoPositivo) {
      movimientosCero.push(`Fila ${m.linea} (cargo=${m.cargo}, abono=${m.abono})`);
    }
  }
  const v5Ok = movimientosCero.length === 0;
  const v5Detalle = v5Ok
    ? `Todos los ${movimientos.length} movimientos tienen importe mayor a cero (0 registros en 0/0).`
    : `Se detectaron movimientos con importe inválido o en 0/0: ${movimientosCero.join(", ")}.`;

  // V6: ID único por movimiento y filtro de duplicados
  const cuentaIdParaHash = cuentaObjetivo ? cuentaObjetivo.id : "SIN-CUENTA";
  const contadorSecuenciaArchivo = new Map();
  const movimientosConId = movimientos.map((m) => {
    const tipo = m.abono > 0 ? "A" : "C";
    const monto = m.abono > 0 ? m.abono : m.cargo;
    const refNorm = (m.referencia || "SINREF").toUpperCase().replace(/\s+/g, "_");
    const base = `${cuentaIdParaHash}|${m.fecha}|${tipo}${Number(monto || 0).toFixed(2)}|${refNorm}`;
    const sec = (contadorSecuenciaArchivo.get(base) || 0) + 1;
    contadorSecuenciaArchivo.set(base, sec);
    const uid = construirIdUnicoMovimiento(cuentaIdParaHash, m, sec);
    const esDuplicado = idsExistentes.has(uid);
    return {
      ...m,
      uid,
      esDuplicado,
      cuentaId: cuentaIdParaHash,
      cuentaMascara: cuentaObjetivo?.mascara || meta.cuentaMascara,
      empresa: cuentaObjetivo?.empresa || "",
    };
  });

  const movimientosDuplicados = movimientosConId.filter((m) => m.esDuplicado);
  const movimientosNuevos = movimientosConId.filter((m) => !m.esDuplicado);

  const v6Detalle =
    movimientosDuplicados.length > 0
      ? `Filtro anti-duplicados activo: ${movimientosNuevos.length} movimiento(s) nuevo(s) y ${movimientosDuplicados.length} duplicado(s) omitido(s).`
      : `Todos los ${movimientosNuevos.length} movimiento(s) tienen ID único nuevo.`;

  const reglas = [
    { codigo: "V1", nombre: "Cuenta en catálogo activo", ok: v1Ok, detalle: v1Detalle, bloqueante: true },
    { codigo: "V2", nombre: "Saldo inicial vs cierre anterior", ok: v2Ok, detalle: v2Detalle, bloqueante: true },
    { codigo: "V3", nombre: "Cuadre aritmético de saldo final", ok: v3Ok, detalle: v3Detalle, bloqueante: true },
    { codigo: "V4", nombre: "Integridad cronológica de fechas", ok: v4Ok, detalle: v4Detalle, bloqueante: true },
    { codigo: "V5", nombre: "Importe > 0 (bloqueo de 0/0)", ok: v5Ok, detalle: v5Detalle, bloqueante: true },
    { codigo: "V6", nombre: "ID único y filtro de duplicados", ok: true, detalle: v6Detalle, bloqueante: false },
  ];

  const aprobada = reglas.filter((r) => r.bloqueante).every((r) => r.ok);

  const fallos = reglas.filter((r) => !r.ok);
  const mensajeRechazo = aprobada
    ? ""
    : `RECHAZO EN VALIDACIÓN PREVIA (${fallos.map((f) => f.codigo).join(", ")}): ${fallos.map((f) => f.detalle).join(" ")} El archivo NO se guardó ni se envió al ERP.`;

  return {
    aprobada,
    nombreArchivo,
    meta,
    cuenta: cuentaObjetivo,
    reglas,
    totalAbonos: Number(totalAbonos.toFixed(2)),
    totalCargos: Number(totalCargos.toFixed(2)),
    saldoCalculado,
    diferenciaSaldo,
    movimientosTotales: movimientosConId,
    movimientosNuevos,
    movimientosDuplicados,
    mensajeRechazo,
  };
}
