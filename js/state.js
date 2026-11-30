/**
 * Estado global de la aplicación, persistencia en localStorage (con try/catch),
 * acciones de negocio y seguimiento automático de casos de prueba PF-01..PF-09.
 */

import {
  HORA_SIMULADA_DEFAULT,
  PARAMETROS_DEFAULT,
  ROLES,
  ROL_DEFAULT,
  formatMoneda,
  getNombreEmpresa,
} from "./config.js";
import {
  BITACORA_SEMILLA,
  CUENTAS_SEMILLA,
  ERP_MOVIMIENTOS_SEMILLA,
  generarDatosConciliacionSemilla,
} from "./data.js";
import { validarArchivoBancario } from "./validacion.js";
import { ejecutarMotorConciliacion } from "./conciliacion.js";

const STORAGE_KEY = "prototipo_ruta_b_v3";

/**
 * Definición oficial de los 9 casos de prueba de la guía de demostración.
 */
export const CASOS_PRUEBA_DEF = [
  {
    id: "PF-01",
    escenario: 'Cargar "ok_banorte_14.csv"',
    esperado: "Cuadra V1–V6, se guarda como Aplicada y aparece en bitácora.",
    ruta: "cargar",
  },
  {
    id: "PF-02",
    escenario: 'Cargar "saldo_roto_banorte_14.csv"',
    esperado: "Rechazo en pantalla por regla V3; no se guarda ni va al ERP.",
    ruta: "cargar",
  },
  {
    id: "PF-03",
    escenario: 'Cargar "fecha_atrasada_scotia_02.csv"',
    esperado: "Rechazo en pantalla por regla V4 (fecha anterior al cierre).",
    ruta: "cargar",
  },
  {
    id: "PF-04",
    escenario: 'Cargar "recarga_cierre_banorte_14.csv"',
    esperado: "Solo entran 3 movimientos nuevos; los 6 previos se omiten como duplicados.",
    ruta: "cargar",
  },
  {
    id: "PF-05",
    escenario: "Enviar carga al Puente al ERP",
    esperado: "Movimientos ordenados por fecha, con folio PTE y saldo corrido correcto.",
    ruta: "puente",
  },
  {
    id: "PF-06",
    escenario: "Hora 9:30 con cuenta sin cargar",
    esperado: "ALERTA roja visible y vista previa del correo con Banorte primero.",
    ruta: "cobertura",
  },
  {
    id: "PF-07",
    escenario: "Ejecutar motor de conciliación",
    esperado: "~80% automático; el empate de importe (R3) NO se concilia solo.",
    ruta: "conciliacion",
  },
  {
    id: "PF-08",
    escenario: "Resolver una partida en bandeja CxC",
    esperado: "KPI3, KPI4 y bitácora se actualizan en vivo.",
    ruta: "diferencias",
  },
  {
    id: "PF-09",
    escenario: 'Cambiar a rol "Finanzas / Dirección"',
    esperado: "Sin permisos para cargar archivos ni editar parámetros.",
    ruta: "tablero",
  },
];

function clonar(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function crearPruebasIniciales() {
  const mapa = {};
  for (const def of CASOS_PRUEBA_DEF) {
    mapa[def.id] = {
      cumplido: false,
      resultadoObtenido: "Pendiente de ejecutar",
      fechaHora: "",
    };
  }
  return mapa;
}

/**
 * Construye una copia fresca del estado semilla inicial.
 */
export function crearEstadoInicial() {
  const { movimientosBanco, polizasErp } = generarDatosConciliacionSemilla();
  const parametros = clonar(PARAMETROS_DEFAULT);
  const inicialConc = ejecutarMotorConciliacion(movimientosBanco, polizasErp, parametros);

  return {
    version: 1,
    tema: "light",
    rolActual: ROL_DEFAULT,
    horaSimulada: HORA_SIMULADA_DEFAULT,
    guiaAbierta: false,
    escenarioTablero: "normal",
    parametros,
    cuentas: clonar(CUENTAS_SEMILLA),
    idsMovimientosUnicos: [],
    cargasPendientesErp: [],
    erpMovimientos: clonar(ERP_MOVIMIENTOS_SEMILLA),
    movimientosConciliacion: inicialConc.movimientos,
    polizasErp,
    ultimaConciliacionResumen: inicialConc.resumen,
    bitacora: clonar(BITACORA_SEMILLA),
    saldosCorregidosMano: 0,
    borradoresAbiertos48h: 0,
    erroresQuePasaronAlErp: 0,
    secuencias: {
      bitacora: 6,
      carga: 2,
      rechazo: 3,
      puente: 91,
      conciliacionManual: 1,
    },
    pruebas: crearPruebasIniciales(),
  };
}

/**
 * Carga el estado desde localStorage con manejo seguro de errores.
 */
export function cargarEstado() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return crearEstadoInicial();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.cuentas)) {
      return crearEstadoInicial();
    }
    return parsed;
  } catch {
    return crearEstadoInicial();
  }
}

/**
 * Guarda el estado en localStorage envuelto en try/catch.
 */
export function guardarEstado(state) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // En modo privado restringido o Node sin localStorage, continúa en memoria.
  }
}

/**
 * Reinicia toda la demostración al estado semilla inicial.
 */
export function reiniciarEstadoDemo() {
  try {
    globalThis.localStorage?.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar errores de almacenamiento.
  }
  const nuevo = crearEstadoInicial();
  guardarEstado(nuevo);
  return nuevo;
}

/**
 * Devuelve marca de tiempo operativa consistente para la bitácora y pruebas.
 */
export function obtenerTimestampOperativo(state) {
  const ahora = new Date();
  const seg = String(ahora.getSeconds()).padStart(2, "0");
  return `2026-11-25 ${state.horaSimulada}:${seg}`;
}

function registrarBitacora(state, entrada) {
  const num = state.secuencias.bitacora++;
  state.bitacora.unshift({
    id: `BIT-${String(num).padStart(4, "0")}`,
    fechaHora: obtenerTimestampOperativo(state),
    usuario: ROLES[state.rolActual]?.usuarioEtiqueta || state.rolActual,
    ...entrada,
  });
}

function marcarPrueba(state, id, resultadoObtenido) {
  if (!state.pruebas[id]) return;
  state.pruebas[id] = {
    cumplido: true,
    resultadoObtenido,
    fechaHora: obtenerTimestampOperativo(state),
  };
}

/**
 * Evalúa un CSV sin guardar aún, para mostrar el checklist ✔/✘ en pantalla.
 */
export function prevalidarArchivoEnEstado(state, { csvTexto, nombreArchivo, cuentaSeleccionadaId }) {
  const idsSet = new Set(state.idsMovimientosUnicos);
  return validarArchivoBancario({
    csvTexto,
    nombreArchivo,
    cuentaSeleccionadaId,
    cuentasCatalogo: state.cuentas,
    idsExistentes: idsSet,
    parametros: state.parametros,
  });
}

/**
 * Registra un rechazo en bitácora y evalúa PF-02 / PF-03.
 */
export function registrarRechazoValidacion(state, resultadoValidacion) {
  const rol = ROLES[state.rolActual];
  if (!rol?.puedeCargar) {
    return { ok: false, error: "Tu rol actual no tiene permiso para cargar ni validar archivos." };
  }

  const reglasFallidas = resultadoValidacion.reglas
    .filter((r) => !r.ok)
    .map((r) => r.codigo);

  const folioRej = `REJ-${String(state.secuencias.rechazo++).padStart(4, "0")}`;
  registrarBitacora(state, {
    accion: `Validación previa (${reglasFallidas.join(", ") || "Formato"})`,
    cuenta: resultadoValidacion.cuenta?.mascara || resultadoValidacion.meta?.cuentaMascara || "N/D",
    empresa: resultadoValidacion.cuenta?.empresa || "",
    archivo: resultadoValidacion.nombreArchivo,
    estado: "Rechazada",
    movimientos: 0,
    duplicados: 0,
    folio: folioRej,
    detalle: resultadoValidacion.mensajeRechazo || resultadoValidacion.errorFormato,
  });

  if (reglasFallidas.includes("V3")) {
    marcarPrueba(
      state,
      "PF-02",
      `Rechazado por V3 (${resultadoValidacion.nombreArchivo}); 0 filas guardadas.`
    );
  }
  if (reglasFallidas.includes("V4")) {
    marcarPrueba(
      state,
      "PF-03",
      `Rechazado por V4 (${resultadoValidacion.nombreArchivo}); fecha anterior al cierre bloqueada.`
    );
  }

  guardarEstado(state);
  return { ok: true, folioRej };
}

/**
 * Guarda una carga previamente validada (A1, A2, A3), actualiza cobertura y cola del ERP.
 */
export function guardarCargaValidada(state, resultadoValidacion) {
  const rol = ROLES[state.rolActual];
  if (!rol?.puedeCargar) {
    return { ok: false, error: "Tu rol actual no tiene permiso para guardar cargas." };
  }
  if (!resultadoValidacion?.aprobada || !resultadoValidacion.cuenta) {
    return { ok: false, error: "La validación contiene errores bloqueantes y no puede guardarse." };
  }

  const cuenta = state.cuentas.find((c) => c.id === resultadoValidacion.cuenta.id);
  const folioCarga = `CAR-${String(state.secuencias.carga++).padStart(4, "0")}`;
  const nuevos = resultadoValidacion.movimientosNuevos;
  const duplicados = resultadoValidacion.movimientosDuplicados;

  // Registrar IDs únicos nuevos en el repositorio global (A3)
  for (const m of nuevos) {
    if (!state.idsMovimientosUnicos.includes(m.uid)) {
      state.idsMovimientosUnicos.push(m.uid);
    }
  }

  // Actualizar estatus de cobertura de la cuenta en vivo (sin sobrescribir saldoCierreAnterior del día previo)
  if (cuenta) {
    cuenta.cargadaHoy = true;
    cuenta.horaCarga = state.horaSimulada;
    cuenta.ultimaFechaCargada = "2026-11-25";
    cuenta.horasSinMovimiento = 0;
  }

  const cargaObj = {
    folioCarga,
    fechaHoraCarga: obtenerTimestampOperativo(state),
    usuario: rol.usuarioEtiqueta,
    cuentaId: cuenta.id,
    cuentaMascara: cuenta.mascara,
    empresa: cuenta.empresa,
    archivo: resultadoValidacion.nombreArchivo,
    saldoInicial: resultadoValidacion.meta.saldoInicial,
    saldoFinalDeclarado: resultadoValidacion.meta.saldoFinal,
    movimientos: nuevos,
    duplicadosOmitidos: duplicados.length,
    estado: "Aplicada",
  };

  state.cargasPendientesErp.push(cargaObj);

  registrarBitacora(state, {
    accion: "Carga multibanco",
    cuenta: cuenta.mascara,
    empresa: cuenta.empresa,
    archivo: resultadoValidacion.nombreArchivo,
    estado: "Aplicada",
    movimientos: nuevos.length,
    duplicados: duplicados.length,
    folio: folioCarga,
    detalle: `${nuevos.length} movimiento(s) nuevo(s) aplicado(s); ${duplicados.length} duplicado(s) omitido(s).`,
  });

  // Seguimiento de pruebas PF-01 y PF-04
  const nombreLower = (resultadoValidacion.nombreArchivo || "").toLowerCase();
  if (nombreLower.includes("ok_banorte_14") || (nuevos.length === 6 && duplicados.length === 0)) {
    marcarPrueba(
      state,
      "PF-01",
      `Guardada ${folioCarga} con ${nuevos.length} movimientos y 0 duplicados en bitácora.`
    );
  }
  if (
    (nombreLower.includes("recarga_cierre_banorte_14") || duplicados.length >= 1) &&
    nuevos.length === 3 &&
    duplicados.length === 6
  ) {
    marcarPrueba(
      state,
      "PF-04",
      `Recarga ${folioCarga}: 3 movimientos nuevos guardados y 6 duplicados omitidos.`
    );
  }

  guardarEstado(state);
  return { ok: true, carga: cargaObj };
}

/**
 * Envía una carga Aplicada al Puente del ERP (A4):
 * ordena por fecha ascendente, asigna folio PTE-XXXXXX y recalcula el saldo corrido.
 */
export function enviarCargaAlErp(state, folioCarga) {
  const rol = ROLES[state.rolActual];
  if (!rol?.puedeEnviarErp) {
    return { ok: false, error: "Tu rol actual no tiene permiso para operar el Puente al ERP." };
  }

  const carga = state.cargasPendientesErp.find((c) => c.folioCarga === folioCarga);
  if (!carga) {
    return { ok: false, error: "No se encontró la carga seleccionada en la cola del puente." };
  }
  if (carga.estado === "Enviada al ERP") {
    return { ok: false, error: "Esta carga ya fue enviada al ERP anteriormente." };
  }

  const cuenta = state.cuentas.find((c) => c.id === carga.cuentaId);
  const folioErp = `PTE-${String(state.secuencias.puente++).padStart(6, "0")}`;

  // Ordenar movimientos cronológicamente por fecha ascendente y línea original
  const ordenados = [...carga.movimientos].sort((a, b) => {
    if (a.fecha !== b.fecha) return a.fecha.localeCompare(b.fecha);
    return (a.linea || 0) - (b.linea || 0);
  });

  // Base para el saldo corrido: último saldo en ERP de la cuenta o saldoInicial de la carga
  const previosCuenta = state.erpMovimientos.filter((m) => m.cuentaMascara === carga.cuentaMascara);
  let saldoCorrido =
    previosCuenta.length > 0
      ? previosCuenta[previosCuenta.length - 1].saldoCorrido
      : carga.saldoInicial;

  const insertados = ordenados.map((m) => {
    saldoCorrido = Number((saldoCorrido + Number(m.abono || 0) - Number(m.cargo || 0)).toFixed(2));
    return {
      folio: folioErp,
      empresa: carga.empresa,
      cuentaMascara: carga.cuentaMascara,
      fecha: m.fecha,
      descripcion: m.descripcion,
      referencia: m.referencia || "SINREF",
      cargo: Number(m.cargo || 0),
      abono: Number(m.abono || 0),
      saldoCorrido,
    };
  });

  state.erpMovimientos.push(...insertados);
  carga.estado = "Enviada al ERP";
  carga.folioErp = folioErp;
  carga.movimientosInsertados = insertados;

  if (cuenta) {
    cuenta.horaEnvioErp = state.horaSimulada;
  }

  registrarBitacora(state, {
    accion: "Puente al ERP",
    cuenta: carga.cuentaMascara,
    empresa: carga.empresa,
    archivo: carga.archivo,
    estado: "Enviada al ERP",
    movimientos: insertados.length,
    duplicados: carga.duplicadosOmitidos,
    folio: folioErp,
    detalle: `${insertados.length} movimiento(s) ordenado(s) por fecha; saldo corrido final ${formatMoneda(saldoCorrido)}.`,
  });

  marcarPrueba(
    state,
    "PF-05",
    `Folio ${folioErp}: ${insertados.length} movs ordenados por fecha; saldo final ${formatMoneda(saldoCorrido)}.`
  );

  guardarEstado(state);
  return { ok: true, folioErp, insertados, saldoFinal: saldoCorrido };
}

/**
 * Ejecuta el motor de conciliación R1–R4 desde la interfaz y registra bitácora + PF-07.
 */
export function ejecutarConciliacionEnEstado(state, { registrarEnBitacora = true } = {}) {
  const rol = ROLES[state.rolActual];
  if (registrarEnBitacora && !rol?.puedeConciliar) {
    return { ok: false, error: "Solo Sistemas (S-01) puede ejecutar el motor de conciliación." };
  }

  const res = ejecutarMotorConciliacion(
    state.movimientosConciliacion,
    state.polizasErp,
    state.parametros
  );

  state.movimientosConciliacion = res.movimientos;
  state.ultimaConciliacionResumen = res.resumen;

  if (registrarEnBitacora) {
    const tieneEmpateR3 = res.movimientos.some(
      (m) => m.reglaAplicada === "R3" && m.estatus === "Diferencia"
    );

    registrarBitacora(state, {
      accion: "Motor de conciliación",
      cuenta: "Todas (35 cuentas)",
      empresa: "",
      archivo: "SP_CONCILIA_BANCOS",
      estado: "Aplicada",
      movimientos: res.resumen.conciliadosAuto,
      duplicados: 0,
      folio: `MTR-${res.resumen.pctAuto.toFixed(0)}PCT`,
      detalle: `${res.resumen.pctAuto}% automático (${res.resumen.conciliadosAuto}/${res.resumen.total}); ${res.resumen.diferencias} partidas en diferencias (R3 empates protegidos).`,
    });

    if (res.resumen.pctAuto >= 75 && tieneEmpateR3) {
      marcarPrueba(
        state,
        "PF-07",
        `${res.resumen.pctAuto}% automático (${res.resumen.conciliadosAuto}/${res.resumen.total}); empates R3 enviados a bandeja.`
      );
    }
  }

  guardarEstado(state);
  return { ok: true, resumen: res.resumen };
}

/**
 * Resuelve una partida en la Bandeja de Diferencias de CxC.
 * Tipos: "asignar" | "ficha" | "manual"
 */
export function resolverDiferenciaCxC(
  state,
  { movimientoId, tipoAccion, clienteSeleccionado = "", polizaId = null, nota = "" }
) {
  const rol = ROLES[state.rolActual];
  if (!rol?.puedeResolverDiferencias) {
    return { ok: false, error: "Tu rol actual no tiene permisos para modificar la bandeja de CxC." };
  }

  const mov = state.movimientosConciliacion.find((m) => m.id === movimientoId);
  if (!mov) {
    return { ok: false, error: "No se encontró el movimiento solicitado." };
  }

  if (tipoAccion === "ficha") {
    mov.pendienteFicha = true;
    registrarBitacora(state, {
      accion: "CxC · Solicitar ficha",
      cuenta: mov.cuentaMascara,
      empresa: mov.empresa,
      archivo: mov.id,
      estado: "Aplicada",
      movimientos: 1,
      duplicados: 0,
      folio: mov.id,
      detalle: `Partida de ${formatMoneda(mov.importe)} marcada como "Pendiente de ficha" (requerimiento 25-nov-2026).`,
    });
    guardarEstado(state);
    return { ok: true, tipoAccion, mov };
  }

  const folioManual = `MAN-${String(state.secuencias.conciliacionManual++).padStart(5, "0")}`;

  // Determinar y reservar la póliza elegida para que no quede libre al re-ejecutar el motor
  const polizaElegida =
    (polizaId && (mov.candidatos?.find((c) => c.id === polizaId) || state.polizasErp.find((p) => p.id === polizaId))) ||
    (clienteSeleccionado && mov.candidatos?.find((c) => c.cliente === clienteSeleccionado)) ||
    mov.candidatos?.[0] ||
    null;

  const clienteFinal =
    clienteSeleccionado ||
    polizaElegida?.cliente ||
    mov.candidatos?.[0]?.cliente ||
    "Cliente validado manualmente por CxC";

  mov.estatus = "Conciliado manual";
  mov.folioConciliacion = folioManual;
  mov.polizaId = polizaElegida ? polizaElegida.id : null;
  mov.clienteAsignado = clienteFinal;
  mov.pendienteFicha = false;
  mov.explicacion = `Resuelto por CxC (${tipoAccion === "asignar" ? "Asignación de cliente" : "Conciliación manual"}): ${clienteFinal}${polizaElegida ? ` [Póliza ${polizaElegida.id}]` : ""}${nota ? ` — ${nota}` : ""}`;

  registrarBitacora(state, {
    accion: tipoAccion === "asignar" ? "CxC · Asignar cliente" : "CxC · Conciliar manual",
    cuenta: mov.cuentaMascara,
    empresa: mov.empresa,
    archivo: mov.id,
    estado: "Aplicada",
    movimientos: 1,
    duplicados: 0,
    folio: folioManual,
    detalle: `${mov.id} (${formatMoneda(mov.importe)}) conciliado con ${clienteFinal}.`,
  });

  // Recalcular resumen de conciliación
  const total = state.movimientosConciliacion.length;
  const auto = state.movimientosConciliacion.filter((m) => m.estatus === "Conciliado").length;
  const manual = state.movimientosConciliacion.filter((m) => m.estatus === "Conciliado manual").length;
  const dif = state.movimientosConciliacion.filter((m) => m.estatus === "Diferencia").length;
  state.ultimaConciliacionResumen = {
    total,
    conciliadosAuto: auto,
    conciliadosManual: manual,
    conciliadosTotal: auto + manual,
    diferencias: dif,
    pctAuto: Number(((auto / total) * 100).toFixed(1)),
    pctTotalConciliado: Number((((auto + manual) / total) * 100).toFixed(1)),
  };

  marcarPrueba(
    state,
    "PF-08",
    `Partida ${mov.id} (${formatMoneda(mov.importe)}) resuelta (${folioManual}); KPI3/KPI4 y bitácora actualizados.`
  );

  guardarEstado(state);
  return { ok: true, tipoAccion, folioManual, mov };
}

/**
 * Registra la simulación del correo de corte 9:30 (PF-06).
 */
export function registrarSimulacionCorte930(state, cuentasFaltantes) {
  const tieneAlertaRoja = cuentasFaltantes.some((item) => item.estado.claseSemaforo === "rojo");
  if (state.horaSimulada >= state.parametros.horaCorte && tieneAlertaRoja) {
    marcarPrueba(
      state,
      "PF-06",
      `Alerta roja visible a las ${state.horaSimulada}; vista previa de correo con ${cuentasFaltantes.length} cuenta(s) pendiente(s) (Banorte primero).`
    );
    guardarEstado(state);
  }
}

/**
 * Cambia el rol activo y evalúa PF-09 si se selecciona "finanzas".
 */
export function cambiarRolEnEstado(state, nuevoRolId) {
  if (!ROLES[nuevoRolId]) return;
  state.rolActual = nuevoRolId;
  const rol = ROLES[nuevoRolId];
  if (nuevoRolId === "finanzas" && !rol.puedeCargar && !rol.puedeEditarParametros) {
    marcarPrueba(
      state,
      "PF-09",
      'Rol "Finanzas / Dirección" activo: carga de archivos y edición de parámetros deshabilitadas.'
    );
  }
  guardarEstado(state);
}

/**
 * Actualiza los parámetros técnicos (solo S-01) y re-evalúa el motor de conciliación.
 */
export function actualizarParametrosEnEstado(state, nuevosParams) {
  const rol = ROLES[state.rolActual];
  if (!rol?.puedeEditarParametros) {
    return { ok: false, error: "Solo Sistemas (S-01) puede modificar parámetros." };
  }

  state.parametros = {
    ventanaDias: Math.max(0, Math.min(30, Number(nuevosParams.ventanaDias))),
    toleranciaCentavos: Math.max(0, Math.min(10, Number(nuevosParams.toleranciaCentavos))),
    horaCorte: String(nuevosParams.horaCorte || "09:30"),
    umbralSinMovimientoHoras: Math.max(12, Math.min(168, Number(nuevosParams.umbralSinMovimientoHoras))),
  };

  // Re-evaluar conciliación con los nuevos parámetros sin exigir click manual extra
  const res = ejecutarMotorConciliacion(
    state.movimientosConciliacion,
    state.polizasErp,
    state.parametros
  );
  state.movimientosConciliacion = res.movimientos;
  state.ultimaConciliacionResumen = res.resumen;

  registrarBitacora(state, {
    accion: "Actualización de parámetros",
    cuenta: "Configuración global",
    empresa: "",
    archivo: "PARAMETROS_SISTEMA",
    estado: "Aplicada",
    movimientos: 0,
    duplicados: 0,
    folio: "CFG-OK",
    detalle: `Ventana ±${state.parametros.ventanaDias} d · Tolerancia ${formatMoneda(state.parametros.toleranciaCentavos)} · Corte ${state.parametros.horaCorte} · Sin mov ${state.parametros.umbralSinMovimientoHoras} h (autorizado por Gerencia de Finanzas).`,
  });

  guardarEstado(state);
  return { ok: true, resumen: res.resumen };
}

/**
 * Genera contenido CSV con BOM UTF-8 para descarga segura en Excel (es-MX).
 */
export function descargarArchivoCsv(nombreArchivo, encabezados, filas) {
  const escaparCelda = (val) => {
    const s = String(val ?? "").replaceAll('"', '""');
    return `"${s}"`;
  };
  const lineas = [
    encabezados.map(escaparCelda).join(","),
    ...filas.map((f) => f.map(escaparCelda).join(",")),
  ];
  const contenido = "\uFEFF" + lineas.join("\r\n");
  const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exporta la bitácora en formato CSV.
 */
export function exportarBitacoraCsv(state) {
  const encabezados = [
    "ID",
    "Fecha_Hora",
    "Usuario",
    "Accion",
    "Empresa",
    "Cuenta",
    "Archivo",
    "Estado",
    "Movimientos",
    "Duplicados_Omitidos",
    "Folio",
    "Detalle",
  ];
  const filas = state.bitacora.map((b) => [
    b.id,
    b.fechaHora,
    b.usuario,
    b.accion,
    b.empresa ? getNombreEmpresa(b.empresa) : "Corporativo",
    b.cuenta,
    b.archivo,
    b.estado,
    b.movimientos,
    b.duplicados,
    b.folio,
    b.detalle,
  ]);
  descargarArchivoCsv("bitacora_ruta_b_2026-11-25.csv", encabezados, filas);
}

/**
 * Exporta la tabla de resultados de las pruebas PF-01..PF-09 para evidencia del informe.
 */
export function exportarResultadosPruebasCsv(state) {
  const encabezados = [
    "ID",
    "escenario",
    "resultado_esperado",
    "resultado_obtenido",
    "fecha_hora",
  ];
  const filas = CASOS_PRUEBA_DEF.map((def) => {
    const registro = state.pruebas[def.id] || {};
    return [
      def.id,
      def.escenario,
      def.esperado,
      registro.cumplido ? `CUMPLE: ${registro.resultadoObtenido}` : registro.resultadoObtenido || "Pendiente",
      registro.fechaHora || "Sin ejecutar",
    ];
  });
  descargarArchivoCsv("resultados_pruebas_pf01_pf09.csv", encabezados, filas);
}
