/**
 * Cálculo en vivo de los 6 KPIs del proyecto y estatus de cobertura (A6).
 */

import { ESCENARIOS_CRITICOS } from "./config.js";

/**
 * Determina el estatus de una cuenta según hora simulada, hora de corte y umbral 48h.
 * @param {object} cuenta Cuenta del catálogo.
 * @param {string} horaSimulada Hora simulada actual ("08:30", "09:00", "09:30", "13:00").
 * @param {object} parametros Parámetros activos.
 * @param {string} [escenarioId] Escenario crítico activo en el tablero.
 * @returns {object} { codigo, etiqueta, claseSemaforo, cargadaAlCorte }
 */
export function evaluarEstatusCuenta(cuenta, horaSimulada, parametros, escenarioId = "normal") {
  // Escenario E2: caída del portal Banorte
  if (escenarioId === "caida_banorte" && cuenta.banco === "Banorte") {
    return {
      codigo: "ALERTA",
      etiqueta: "ALERTA · Portal Banorte caído",
      claseSemaforo: "rojo",
      cargadaAlCorte: false,
      cargadaALaHora: false,
    };
  }

  const umbral48 = Number(parametros?.umbralSinMovimientoHoras ?? 48);
  const horaCorte = parametros?.horaCorte || "09:30";

  // Verificar si está cargada a la hora simulada
  const cargadaALaHora = Boolean(cuenta.cargadaHoy && cuenta.horaCarga && cuenta.horaCarga <= horaSimulada);
  const cargadaAlCorte = Boolean(cuenta.cargadaHoy && cuenta.horaCarga && cuenta.horaCarga <= horaCorte);

  if (cargadaALaHora) {
    return {
      codigo: "CARGADA",
      etiqueta: "CARGADA",
      claseSemaforo: "verde",
      cargadaAlCorte,
      cargadaALaHora: true,
    };
  }

  // Distinguir cuenta sin movimiento >= umbral (ej. Santander ***05 con 48 h)
  if (!cuenta.cargadaHoy && Number(cuenta.horasSinMovimiento || 0) >= umbral48) {
    return {
      codigo: "REVISAR",
      etiqueta: `REVISAR – sin movimiento ${cuenta.horasSinMovimiento} h`,
      claseSemaforo: "ambar",
      cargadaAlCorte: false,
      cargadaALaHora: false,
    };
  }

  // Si ya llegó o pasó la hora de corte (9:30) y sigue sin cargarse -> ALERTA roja
  if (horaSimulada >= horaCorte) {
    return {
      codigo: "ALERTA",
      etiqueta: `ALERTA ${horaCorte}`,
      claseSemaforo: "rojo",
      cargadaAlCorte: false,
      cargadaALaHora: false,
    };
  }

  return {
    codigo: "PENDIENTE",
    etiqueta: `PENDIENTE (antes de ${horaCorte})`,
    claseSemaforo: "ambar",
    cargadaAlCorte: false,
    cargadaALaHora: false,
  };
}

/**
 * Calcula en vivo los 6 KPIs oficiales del prototipo.
 * @param {object} state Estado completo de la aplicación.
 * @param {object} [opciones]
 * @param {string} [opciones.empresa] Filtro opcional por empresa ("Todas" o nombre).
 * @param {string} [opciones.escenarioId] Escenario crítico para el tablero ("normal", etc.).
 * @returns {object} Objeto con métricas detalladas y lista de los 6 KPIs.
 */
export function calcularKPIs(state, opciones = {}) {
  const empresaFiltro = opciones.empresa || "Todas";
  const escenarioId = opciones.escenarioId || "normal";
  const escenario = ESCENARIOS_CRITICOS[escenarioId] || ESCENARIOS_CRITICOS.normal;

  const cuentasFiltradas =
    empresaFiltro === "Todas"
      ? state.cuentas
      : state.cuentas.filter((c) => c.empresa === empresaFiltro);

  const movsFiltrados =
    empresaFiltro === "Todas"
      ? state.movimientosConciliacion
      : state.movimientosConciliacion.filter((m) => m.empresa === empresaFiltro);

  const bitacoraFiltrada =
    empresaFiltro === "Todas"
      ? state.bitacora
      : state.bitacora.filter((b) => !b.empresa || b.empresa === empresaFiltro);

  // KPI1: Cobertura al corte 9:30
  const totalCuentas = cuentasFiltradas.length || 1;
  const evaluaciones = cuentasFiltradas.map((c) => ({
    cuenta: c,
    estado: evaluarEstatusCuenta(c, state.horaSimulada, state.parametros, escenarioId),
  }));

  let cuentasCargadas = evaluaciones.filter((e) => e.estado.cargadaALaHora).length;
  const banorteCuentas = evaluaciones.filter((e) => e.cuenta.banco === "Banorte");
  let banorteCargadas = banorteCuentas.filter((e) => e.estado.cargadaALaHora).length;

  if (escenarioId === "caida_banorte" && empresaFiltro === "Todas") {
    cuentasCargadas = evaluaciones.filter((e) => e.cuenta.banco !== "Banorte" && e.estado.cargadaALaHora).length;
    banorteCargadas = 0;
  }

  const kpi1Pct = Number(((cuentasCargadas / totalCuentas) * 100).toFixed(1));
  const banortePct =
    banorteCuentas.length > 0
      ? Number(((banorteCargadas / banorteCuentas.length) * 100).toFixed(1))
      : 100;
  const kpi1Semaforo = kpi1Pct >= 95 ? "verde" : kpi1Pct >= 85 ? "ambar" : "rojo";

  // KPI2: Tasa de desfase
  const totalMovs = movsFiltrados.length || 1;
  const movsDesfasados = movsFiltrados.filter((m) => Number(m.desfaseDias || 0) >= 1).length;
  const movsDesfaseMayor2 = movsFiltrados.filter((m) => Number(m.desfaseDias || 0) > 2).length;
  let kpi2Pct = Number(((movsDesfasados / totalMovs) * 100).toFixed(1));
  if (escenario.desfasePctOverride !== null && escenario.desfasePctOverride !== undefined) {
    kpi2Pct = escenario.desfasePctOverride;
  }
  const kpi2Semaforo = kpi2Pct <= 15 && movsDesfaseMayor2 === 0 ? "verde" : kpi2Pct <= 25 ? "ambar" : "rojo";

  // KPI3: Conciliación automática (solo reglas R1-R2; manuales se reportan aparte en pctTotal)
  const movsAuto = movsFiltrados.filter((m) => m.estatus === "Conciliado").length;
  const movsManual = movsFiltrados.filter((m) => m.estatus === "Conciliado manual").length;
  const movsDiferencia = movsFiltrados.filter((m) => m.estatus === "Diferencia").length;

  let kpi3Pct = Number(((movsAuto / totalMovs) * 100).toFixed(1));
  let pctTotalConciliado = Number((((movsAuto + movsManual) / totalMovs) * 100).toFixed(1));
  if (escenario.conciliacionOverride !== null && escenario.conciliacionOverride !== undefined) {
    kpi3Pct = escenario.conciliacionOverride;
    pctTotalConciliado = escenario.conciliacionOverride;
  }
  const kpi3Semaforo = kpi3Pct >= 80 ? "verde" : kpi3Pct >= 70 ? "ambar" : "rojo";

  // KPI4: Partidas en diferencias > 7 días
  const difMayor7 = movsFiltrados.filter(
    (m) => m.estatus === "Diferencia" && Number(m.diasSinConciliar || 0) > 7
  ).length;
  const kpi4Pct = Number(((difMayor7 / totalMovs) * 100).toFixed(1));
  const kpi4Semaforo = kpi4Pct <= 5 ? "verde" : kpi4Pct <= 8 ? "ambar" : "rojo";

  // KPI5: Saldos corregidos a mano + borradores abiertos > 48 h
  const saldosCorregidos = Number(state.saldosCorregidosMano || 0);
  const borradoresAbiertos = Number(state.borradoresAbiertos48h || 0);
  const kpi5Semaforo = saldosCorregidos === 0 && borradoresAbiertos < 10 ? "verde" : saldosCorregidos === 0 ? "ambar" : "rojo";

  // KPI6: Bloqueo temprano de errores
  const rechazosBitacora =
    bitacoraFiltrada.filter((b) => b.estado === "Rechazada").length +
    Number(escenario.archivosBloqueadosExtra || 0);
  const erroresDejadosPasarErp = Number(state.erroresQuePasaronAlErp || 0);
  const totalConError = rechazosBitacora + erroresDejadosPasarErp;
  const kpi6Pct =
    totalConError > 0
      ? Number(((rechazosBitacora / totalConError) * 100).toFixed(1))
      : 100.0;
  const kpi6Semaforo = kpi6Pct === 100 ? "verde" : kpi6Pct >= 80 ? "ambar" : "rojo";

  return {
    escenario,
    cobertura: {
      cargadas: cuentasCargadas,
      total: cuentasFiltradas.length,
      pct: kpi1Pct,
      banorteCargadas,
      banorteTotal: banorteCuentas.length,
      banortePct,
      pendientes: evaluaciones.filter((e) => !e.estado.cargadaALaHora),
    },
    conciliacion: {
      total: movsFiltrados.length,
      auto: movsAuto,
      manual: movsManual,
      diferencias: movsDiferencia,
      pctAuto: kpi3Pct,
      pctTotal: pctTotalConciliado,
      difMayor7,
    },
    tarjetas: [
      {
        id: "KPI1",
        titulo: "Cobertura al corte 9:30",
        tipo: "Leading",
        valor: `${kpi1Pct.toFixed(1)}%`,
        detalle: `${cuentasCargadas}/${cuentasFiltradas.length} cuentas · Banorte ${banorteCargadas}/${banorteCuentas.length} (${banortePct.toFixed(0)}%)`,
        base: "Sin medición formal hoy",
        meta: "≥ 95% global · 100% Banorte",
        semaforo: kpi1Semaforo,
      },
      {
        id: "KPI2",
        titulo: "Tasa de desfase",
        tipo: "Lagging",
        valor: `${kpi2Pct.toFixed(1)}%`,
        detalle: `${movsDesfasados} movs ≥1 día atraso · ${movsDesfaseMayor2} con >2 días`,
        base: "77.2% ERP / 80.0% sitio",
        meta: "≤ 15% y 0 cuentas > 2 d",
        semaforo: kpi2Semaforo,
      },
      {
        id: "KPI3",
        titulo: "Conciliación automática",
        tipo: "Lagging",
        valor: `${kpi3Pct.toFixed(1)}%`,
        detalle: `${movsAuto} por reglas de ${movsFiltrados.length} · ${movsManual} resueltas a mano por CxC`,
        base: "0% (21,689 manuales)",
        meta: "≥ 80%",
        semaforo: kpi3Semaforo,
      },
      {
        id: "KPI4",
        titulo: "Diferencias > 7 días",
        tipo: "Lagging",
        valor: `${kpi4Pct.toFixed(1)}%`,
        detalle: `${difMayor7} partidas rezagadas (> 7 d)`,
        base: "25.1%",
        meta: "≤ 5%",
        semaforo: kpi4Semaforo,
      },
      {
        id: "KPI5",
        titulo: "Saldos corregidos + borradores >48h",
        tipo: "Lagging",
        valor: `${saldosCorregidos} / ${borradoresAbiertos}`,
        detalle: "0 saldos reconstruidos · 0 borradores atorados",
        base: "3 cuentas + 693 borradores",
        meta: "0 saldos · < 10 borradores",
        semaforo: kpi5Semaforo,
      },
      {
        id: "KPI6",
        titulo: "Bloqueo temprano de errores",
        tipo: "Leading",
        valor: `${kpi6Pct.toFixed(1)}%`,
        detalle: `${rechazosBitacora} archivo(s) frenados antes del ERP`,
        base: "0%",
        meta: "100% antes del puente",
        semaforo: kpi6Semaforo,
      },
    ],
  };
}
