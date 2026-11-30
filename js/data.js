/**
 * Datos semilla 100% ficticios del prototipo Ruta B.
 * Incluye:
 * - 35 cuentas activas (25 Banorte, 2 Banregio, 3 Scotiabank, 3 Santander, 1 BBVA, 1 Inversión)
 * - 150 movimientos bancarios del día y 158 pólizas en libros (ERP)
 * - Historial de 5 cortes proyectados (simulación del piloto, arranque ene 2027)
 * - Registros iniciales de bitácora y ERP Tesorería
 */

import { FECHA_OPERATIVA } from "./config.js";

/**
 * Catálogo cerrado de las 35 cuentas bancarias activas (enmascaradas).
 * Estado inicial al 25-nov-2026 a las 9:30:
 * - 33 de 35 cuentas cargadas
 * - Banorte ***31 (Valle): pendiente -> ALERTA 9:30 (roja)
 * - Santander ***05 (Cumbre): sin movimiento en 48 h -> REVISAR (ámbar)
 */
export const CUENTAS_SEMILLA = [
  // SIERRA (11 cuentas: 8 Banorte, 1 Scotiabank, 1 Santander, 1 Inversión)
  { id: "BNT-11", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***11", saldoCierreAnterior: 245800.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:05", horaEnvioErp: "08:07", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 2 },
  { id: "BNT-12", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***12", saldoCierreAnterior: 189320.50, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:11", horaEnvioErp: "08:13", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 3 },
  { id: "BNT-13", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***13", saldoCierreAnterior: 312450.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:16", horaEnvioErp: "08:18", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 1 },
  { id: "BNT-14", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***14", saldoCierreAnterior: 125400.00, ultimoCierreConfirmado: "2026-11-23", cargadaHoy: true, horaCarga: "08:20", horaEnvioErp: "08:22", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 4 },
  { id: "BNT-15", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***15", saldoCierreAnterior: 98400.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:25", horaEnvioErp: "08:27", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 5 },
  { id: "BNT-16", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***16", saldoCierreAnterior: 154200.75, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:36", horaEnvioErp: "08:38", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 2 },
  { id: "BNT-17", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***17", saldoCierreAnterior: 76900.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:44", horaEnvioErp: "08:45", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 6 },
  { id: "BNT-18", empresa: "Sierra", banco: "Banorte", mascara: "Banorte ***18", saldoCierreAnterior: 204110.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:50", horaEnvioErp: "08:52", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 3 },
  { id: "SCT-01", empresa: "Sierra", banco: "Scotiabank", mascara: "Scotiabank ***01", saldoCierreAnterior: 142300.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:04", horaEnvioErp: "09:06", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 8 },
  { id: "SAN-04", empresa: "Sierra", banco: "Santander", mascara: "Santander ***04", saldoCierreAnterior: 88750.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:08", horaEnvioErp: "09:10", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 7 },
  { id: "INV-90", empresa: "Sierra", banco: "Inversión", mascara: "Inversión ***90", saldoCierreAnterior: 650000.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:14", horaEnvioErp: "09:16", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 12 },

  // CUMBRE (9 cuentas: 6 Banorte, 1 Banregio, 1 Scotiabank, 1 Santander)
  { id: "BNT-21", empresa: "Cumbre", banco: "Banorte", mascara: "Banorte ***21", saldoCierreAnterior: 175600.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:08", horaEnvioErp: "08:10", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 2 },
  { id: "BNT-22", empresa: "Cumbre", banco: "Banorte", mascara: "Banorte ***22", saldoCierreAnterior: 132900.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:14", horaEnvioErp: "08:15", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 4 },
  { id: "BNT-23", empresa: "Cumbre", banco: "Banorte", mascara: "Banorte ***23", saldoCierreAnterior: 218400.25, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:22", horaEnvioErp: "08:24", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 1 },
  { id: "BNT-24", empresa: "Cumbre", banco: "Banorte", mascara: "Banorte ***24", saldoCierreAnterior: 94150.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:38", horaEnvioErp: "08:40", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 5 },
  { id: "BNT-25", empresa: "Cumbre", banco: "Banorte", mascara: "Banorte ***25", saldoCierreAnterior: 164800.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:47", horaEnvioErp: "08:49", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 3 },
  { id: "BNT-26", empresa: "Cumbre", banco: "Banorte", mascara: "Banorte ***26", saldoCierreAnterior: 110500.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:53", horaEnvioErp: "08:55", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 6 },
  { id: "BRG-07", empresa: "Cumbre", banco: "Banregio", mascara: "Banregio ***07", saldoCierreAnterior: 91200.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:03", horaEnvioErp: "09:05", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 9 },
  { id: "SCT-02", empresa: "Cumbre", banco: "Scotiabank", mascara: "Scotiabank ***02", saldoCierreAnterior: 84200.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:11", horaEnvioErp: "09:12", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 8 },
  { id: "SAN-05", empresa: "Cumbre", banco: "Santander", mascara: "Santander ***05", saldoCierreAnterior: 63400.00, ultimoCierreConfirmado: "2026-11-23", cargadaHoy: false, horaCarga: null, horaEnvioErp: null, ultimaFechaCargada: "2026-11-23", horasSinMovimiento: 48 },

  // VALLE (8 cuentas: 6 Banorte [con BNT-31 pendiente], 1 Banregio, 1 Santander)
  { id: "BNT-31", empresa: "Valle", banco: "Banorte", mascara: "Banorte ***31", saldoCierreAnterior: 148500.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: false, horaCarga: null, horaEnvioErp: null, ultimaFechaCargada: "2026-11-24", horasSinMovimiento: 14 },
  { id: "BNT-32", empresa: "Valle", banco: "Banorte", mascara: "Banorte ***32", saldoCierreAnterior: 196200.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:09", horaEnvioErp: "08:11", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 2 },
  { id: "BNT-33", empresa: "Valle", banco: "Banorte", mascara: "Banorte ***33", saldoCierreAnterior: 121700.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:19", horaEnvioErp: "08:21", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 4 },
  { id: "BNT-34", empresa: "Valle", banco: "Banorte", mascara: "Banorte ***34", saldoCierreAnterior: 87400.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:27", horaEnvioErp: "08:29", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 5 },
  { id: "BNT-35", empresa: "Valle", banco: "Banorte", mascara: "Banorte ***35", saldoCierreAnterior: 142800.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:41", horaEnvioErp: "08:43", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 3 },
  { id: "BNT-36", empresa: "Valle", banco: "Banorte", mascara: "Banorte ***36", saldoCierreAnterior: 109350.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:56", horaEnvioErp: "08:58", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 4 },
  { id: "BRG-08", empresa: "Valle", banco: "Banregio", mascara: "Banregio ***08", saldoCierreAnterior: 74500.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:15", horaEnvioErp: "09:17", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 10 },
  { id: "SAN-06", empresa: "Valle", banco: "Santander", mascara: "Santander ***06", saldoCierreAnterior: 93600.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:18", horaEnvioErp: "09:20", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 7 },

  // PRADERA (7 cuentas: 5 Banorte, 1 Scotiabank, 1 BBVA)
  { id: "BNT-41", empresa: "Pradera", banco: "Banorte", mascara: "Banorte ***41", saldoCierreAnterior: 162400.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:12", horaEnvioErp: "08:14", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 3 },
  { id: "BNT-42", empresa: "Pradera", banco: "Banorte", mascara: "Banorte ***42", saldoCierreAnterior: 138900.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:24", horaEnvioErp: "08:26", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 2 },
  { id: "BNT-43", empresa: "Pradera", banco: "Banorte", mascara: "Banorte ***43", saldoCierreAnterior: 115200.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:42", horaEnvioErp: "08:44", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 5 },
  { id: "BNT-44", empresa: "Pradera", banco: "Banorte", mascara: "Banorte ***44", saldoCierreAnterior: 96300.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:51", horaEnvioErp: "08:53", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 4 },
  { id: "BNT-45", empresa: "Pradera", banco: "Banorte", mascara: "Banorte ***45", saldoCierreAnterior: 129500.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "08:58", horaEnvioErp: "09:00", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 3 },
  { id: "SCT-03", empresa: "Pradera", banco: "Scotiabank", mascara: "Scotiabank ***03", saldoCierreAnterior: 81400.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:06", horaEnvioErp: "09:08", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 6 },
  { id: "BBV-09", empresa: "Pradera", banco: "BBVA", mascara: "BBVA ***09", saldoCierreAnterior: 104800.00, ultimoCierreConfirmado: "2026-11-24", cargadaHoy: true, horaCarga: "09:20", horaEnvioErp: "09:22", ultimaFechaCargada: FECHA_OPERATIVA, horasSinMovimiento: 11 },
];

/**
 * Catálogo de clientes y RFCs 100% ficticios para conciliación.
 */
const CLIENTES_FICTICIOS = [
  { cliente: "Refaccionaria Norte Nacional S.A.", rfc: "RNN120304AB1" },
  { cliente: "Taller Diesel del Norte S. de R.L.", rfc: "TDN150819CD2" },
  { cliente: "Autopartes Líder Comercial S.A.", rfc: "ALC180522EF3" },
  { cliente: "Lubricantes del Norte S.A.", rfc: "LDN110214GH4" },
  { cliente: "Tractopartes Generales del País S.A.", rfc: "TGP190710IJ5" },
  { cliente: "Servicios Agrícolas El Mirador", rfc: "SAE141103KL6" },
  { cliente: "Maquinaria y Frenos Industriales S.A.", rfc: "MFI160928MN7" },
  { cliente: "Distribuidora Industrial del Centro", rfc: "DIC130417OP8" },
  { cliente: "Flotillas del Norte S.A. de C.V.", rfc: "FDN170605QR9" },
  { cliente: "Comercializadora Santa Cruz S.A.", rfc: "CSC200112ST0" },
  { cliente: "Transportes Refrigerados Norte", rfc: "TRN100825UV1" },
  { cliente: "Refacciones y Filtros del Norte", rfc: "RFN210330WX2" },
  { cliente: "Servicio Automotriz Moderno", rfc: "SAM151208YZ3" },
  { cliente: "Proveedora Minera Metropolitana S.A.", rfc: "PMM180914AB4" },
  { cliente: "Equipos Hidráulicos del Pacífico", rfc: "EHP120721CD5" },
  { cliente: "Agronegocios Frontera Norte", rfc: "AFN190403EF6" },
];

/**
 * Suma días a una fecha ISO YYYY-MM-DD sin mutar objetos externos.
 */
function sumarDiasIso(fechaIso, deltaDias) {
  const [anio, mes, dia] = fechaIso.split("-").map(Number);
  const dt = new Date(Date.UTC(anio, mes - 1, dia));
  dt.setUTCDate(dt.getUTCDate() + deltaDias);
  return dt.toISOString().slice(0, 10);
}

/**
 * Genera de forma determinística 150 movimientos bancarios del día y sus
 * pólizas/cobros en libros (ERP) para demostrar ~80% de conciliación automática
 * y ~20% de diferencias distribuidas entre los 4 motivos especificados.
 */
export function generarDatosConciliacionSemilla() {
  const empresasLista = ["Sierra", "Cumbre", "Valle", "Pradera"];
  const cuentasPorEmpresa = {
    Sierra: ["Banorte ***11", "Banorte ***12", "Banorte ***13", "Scotiabank ***01"],
    Cumbre: ["Banorte ***21", "Banorte ***22", "Banregio ***07", "Scotiabank ***02"],
    Valle: ["Banorte ***32", "Banorte ***33", "Banregio ***08", "Santander ***06"],
    Pradera: ["Banorte ***41", "Banorte ***42", "Scotiabank ***03", "BBVA ***09"],
  };

  const movimientosBanco = [];
  const polizasErp = [];

  let movIdx = 1;
  let polIdx = 1;

  const crearMovId = (n) => `MOV-${String(n).padStart(4, "0")}`;
  const crearPolId = (n) => `POL-${String(n).padStart(4, "0")}`;

  // 1) 98 movimientos R1: importe exacto + referencia o RFC coincide + fecha dentro de ±3 días
  for (let i = 0; i < 98; i++) {
    const empresa = empresasLista[i % empresasLista.length];
    const cuentas = cuentasPorEmpresa[empresa];
    const cuentaMascara = cuentas[i % cuentas.length];
    const cli = CLIENTES_FICTICIOS[i % CLIENTES_FICTICIOS.length];
    const monto = Number((3200 + ((i * 743) % 42500) + ((i % 4) * 0.25)).toFixed(2));
    const offsetMov = -(i % 2); // 0 o -1 día
    const fechaBanco = sumarDiasIso(FECHA_OPERATIVA, offsetMov);
    const desfasePoliza = (i % 3) - 1; // -1, 0, +1 día respecto a fechaBanco
    const fechaPoliza = sumarDiasIso(fechaBanco, desfasePoliza);
    const usaRef = i % 3 !== 0;
    const ref = usaRef ? `FAC-${5000 + i}` : "";
    const rfc = usaRef ? (i % 2 === 0 ? cli.rfc : "") : cli.rfc;
    const desfaseCarga = i < 18 ? 1 : 0; // 18 movimientos con 1 día de desfase => 12.0% KPI2

    movimientosBanco.push({
      id: crearMovId(movIdx++),
      empresa,
      banco: cuentaMascara.split(" ")[0],
      cuentaMascara,
      fecha: fechaBanco,
      importe: monto,
      referencia: ref,
      rfc,
      concepto: `ABONO ${cli.cliente.slice(0, 22).toUpperCase()}`,
      desfaseDias: desfaseCarga,
      diasSinConciliar: 0,
      estatus: "Pendiente",
      reglaAplicada: null,
      folioConciliacion: null,
      motivoDiferencia: null,
      polizaId: null,
      clienteAsignado: null,
      pendienteFicha: false,
    });

    polizasErp.push({
      id: crearPolId(polIdx++),
      empresa,
      cliente: cli.cliente,
      rfc: cli.rfc,
      fecha: fechaPoliza,
      importe: monto,
      referencia: usaRef ? ref : `FAC-${5000 + i}`,
      factura: `F-${8100 + i}`,
    });
  }

  // 2) 22 movimientos R2: importe exacto + fecha en ventana, SIN referencia ni RFC, con UN solo candidato
  for (let i = 0; i < 22; i++) {
    const empresa = empresasLista[i % empresasLista.length];
    const cuentas = cuentasPorEmpresa[empresa];
    const cuentaMascara = cuentas[(i + 1) % cuentas.length];
    const cli = CLIENTES_FICTICIOS[(i + 5) % CLIENTES_FICTICIOS.length];
    // Montos con centavos únicos para garantizar exactamente 1 candidato
    const monto = Number((11111.11 + i * 1357.19).toFixed(2));
    const fechaBanco = FECHA_OPERATIVA;
    const fechaPoliza = sumarDiasIso(fechaBanco, -(i % 3)); // 0, -1, -2 días

    movimientosBanco.push({
      id: crearMovId(movIdx++),
      empresa,
      banco: cuentaMascara.split(" ")[0],
      cuentaMascara,
      fecha: fechaBanco,
      importe: monto,
      referencia: "",
      rfc: "",
      concepto: "DEPOSITO REFERENCIA ILEGIBLE SPEI",
      desfaseDias: 0,
      diasSinConciliar: 0,
      estatus: "Pendiente",
      reglaAplicada: null,
      folioConciliacion: null,
      motivoDiferencia: null,
      polizaId: null,
      clienteAsignado: null,
      pendienteFicha: false,
    });

    polizasErp.push({
      id: crearPolId(polIdx++),
      empresa,
      cliente: cli.cliente,
      rfc: cli.rfc,
      fecha: fechaPoliza,
      importe: monto,
      referencia: `COB-${7100 + i}`,
      factura: `F-${9100 + i}`,
    });
  }

  // 3) 8 movimientos R3: Empate de importe entre 2 clientes (NUNCA concilia solo)
  const montosEmpate = [48500.00, 29400.00, 18750.00, 15200.00, 12800.00, 9600.00, 7450.00, 5300.00];
  for (let i = 0; i < 8; i++) {
    const empresa = empresasLista[i % empresasLista.length];
    const cuentas = cuentasPorEmpresa[empresa];
    const cuentaMascara = cuentas[0];
    const cliA = CLIENTES_FICTICIOS[(i * 2) % CLIENTES_FICTICIOS.length];
    const cliB = CLIENTES_FICTICIOS[(i * 2 + 1) % CLIENTES_FICTICIOS.length];
    const monto = montosEmpate[i];
    const fechaBanco = sumarDiasIso(FECHA_OPERATIVA, -(i < 3 ? 11 : 1));

    movimientosBanco.push({
      id: crearMovId(movIdx++),
      empresa,
      banco: cuentaMascara.split(" ")[0],
      cuentaMascara,
      fecha: fechaBanco,
      importe: monto,
      referencia: "",
      rfc: "",
      concepto: "TRANSFERENCIA SPEI SIN REFERENCIA",
      desfaseDias: 0,
      diasSinConciliar: i < 3 ? 11 : 2, // 3 partidas > 7 días (montos altos)
      estatus: "Pendiente",
      reglaAplicada: null,
      folioConciliacion: null,
      motivoDiferencia: null,
      polizaId: null,
      clienteAsignado: null,
      pendienteFicha: false,
    });

    // Dos pólizas de clientes distintos con exactamente el mismo importe
    polizasErp.push({
      id: crearPolId(polIdx++),
      empresa,
      cliente: cliA.cliente,
      rfc: cliA.rfc,
      fecha: fechaBanco,
      importe: monto,
      referencia: `EMP-A-${i}`,
      factura: `F-${9500 + i * 2}`,
    });
    polizasErp.push({
      id: crearPolId(polIdx++),
      empresa,
      cliente: cliB.cliente,
      rfc: cliB.rfc,
      fecha: sumarDiasIso(fechaBanco, -1),
      importe: monto,
      referencia: `EMP-B-${i}`,
      factura: `F-${9501 + i * 2}`,
    });
  }

  // 4) 8 movimientos R4a: Sin referencia ni RFC (sin candidato en libros)
  const montosSinRef = [41200.00, 26300.00, 14900.00, 11400.00, 8900.00, 6250.00, 4800.00, 3150.00];
  for (let i = 0; i < 8; i++) {
    const empresa = empresasLista[i % empresasLista.length];
    const cuentas = cuentasPorEmpresa[empresa];
    const cuentaMascara = cuentas[1];
    const diasAtraso = i < 3 ? 14 : 3; // 3 partidas > 7 días
    const fechaBanco = sumarDiasIso(FECHA_OPERATIVA, -diasAtraso);

    movimientosBanco.push({
      id: crearMovId(movIdx++),
      empresa,
      banco: cuentaMascara.split(" ")[0],
      cuentaMascara,
      fecha: fechaBanco,
      importe: montosSinRef[i],
      referencia: "",
      rfc: "",
      concepto: "DEPOSITO EFECTIVO VENTANILLA SIN FICHA",
      desfaseDias: 0,
      diasSinConciliar: diasAtraso,
      estatus: "Pendiente",
      reglaAplicada: null,
      folioConciliacion: null,
      motivoDiferencia: null,
      polizaId: null,
      clienteAsignado: null,
      pendienteFicha: false,
    });
  }

  // 5) 8 movimientos R4b: Pago parcial (referencia/RFC coincide pero importe menor por $X)
  const diffsParciales = [1500.00, 950.00, 620.00, 480.00, 350.00, 290.00, 180.00, 120.00];
  const baseParcial = [38500.00, 24000.00, 19620.00, 16480.00, 13350.00, 10290.00, 8180.00, 6120.00];
  for (let i = 0; i < 8; i++) {
    const empresa = empresasLista[i % empresasLista.length];
    const cuentas = cuentasPorEmpresa[empresa];
    const cuentaMascara = cuentas[2];
    const cli = CLIENTES_FICTICIOS[(i + 3) % CLIENTES_FICTICIOS.length];
    const diff = diffsParciales[i];
    const montoFactura = baseParcial[i];
    const montoBanco = Number((montoFactura - diff).toFixed(2));
    const diasAtraso = i < 2 ? 9 : 2; // 2 partidas > 7 días
    const fechaBanco = sumarDiasIso(FECHA_OPERATIVA, -diasAtraso);
    const ref = `PAR-${6100 + i}`;

    movimientosBanco.push({
      id: crearMovId(movIdx++),
      empresa,
      banco: cuentaMascara.split(" ")[0],
      cuentaMascara,
      fecha: fechaBanco,
      importe: montoBanco,
      referencia: ref,
      rfc: cli.rfc,
      concepto: `ABONO PARCIAL ${cli.cliente.slice(0, 18).toUpperCase()}`,
      desfaseDias: 0,
      diasSinConciliar: diasAtraso,
      estatus: "Pendiente",
      reglaAplicada: null,
      folioConciliacion: null,
      motivoDiferencia: null,
      polizaId: null,
      clienteAsignado: null,
      pendienteFicha: false,
    });

    polizasErp.push({
      id: crearPolId(polIdx++),
      empresa,
      cliente: cli.cliente,
      rfc: cli.rfc,
      fecha: fechaBanco,
      importe: montoFactura,
      referencia: ref,
      factura: `F-${9700 + i}`,
    });
  }

  // 6) 6 movimientos R4c: Fecha fuera de ventana ±3 días (desfase de 4, 5 y 6 días)
  const desfasesVentana = [4, 5, 6, 4, 5, 6];
  const montosVentana = [22400.00, 17800.00, 14100.00, 9950.00, 7600.00, 5400.00];
  for (let i = 0; i < 6; i++) {
    const empresa = empresasLista[i % empresasLista.length];
    const cuentas = cuentasPorEmpresa[empresa];
    const cuentaMascara = cuentas[3];
    const cli = CLIENTES_FICTICIOS[(i + 7) % CLIENTES_FICTICIOS.length];
    const diasAtraso = i < 1 ? 8 : 4; // 1 partida > 7 días => Total >7 días = 3+3+2+1 = 9 (6.0%)
    const fechaBanco = sumarDiasIso(FECHA_OPERATIVA, -diasAtraso);
    const fechaPoliza = sumarDiasIso(fechaBanco, -desfasesVentana[i]);
    const ref = `VNT-${6500 + i}`;

    movimientosBanco.push({
      id: crearMovId(movIdx++),
      empresa,
      banco: cuentaMascara.split(" ")[0],
      cuentaMascara,
      fecha: fechaBanco,
      importe: montosVentana[i],
      referencia: ref,
      rfc: cli.rfc,
      concepto: `TRANSFERENCIA ${cli.cliente.slice(0, 20).toUpperCase()}`,
      desfaseDias: 0,
      diasSinConciliar: diasAtraso,
      estatus: "Pendiente",
      reglaAplicada: null,
      folioConciliacion: null,
      motivoDiferencia: null,
      polizaId: null,
      clienteAsignado: null,
      pendienteFicha: false,
    });

    polizasErp.push({
      id: crearPolId(polIdx++),
      empresa,
      cliente: cli.cliente,
      rfc: cli.rfc,
      fecha: fechaPoliza,
      importe: montosVentana[i],
      referencia: ref,
      factura: `F-${9800 + i}`,
    });
  }

  return { movimientosBanco, polizasErp };
}

/**
 * Historial de 5 cortes simulados para gráficas del tablero.
 * Siempre debe rotularse como proyección del piloto (arranca en enero 2027).
 */
export const CORTES_SIMULADOS_PILOTO = [
  { corte: "Piloto S1", autoPct: 68, difPct: 32 },
  { corte: "Piloto S2", autoPct: 76, difPct: 24 },
  { corte: "Corte S3", autoPct: 80, difPct: 20 },
  { corte: "Estabilización S4", autoPct: 82, difPct: 18 },
  { corte: "Cierre de mes", autoPct: 81, difPct: 19 },
];

/**
 * Bitácora inicial semilla con registros representativos de operación matutina
 * y bloqueos tempranos previos para demostrar el cálculo en vivo de KPI6.
 */
export const BITACORA_SEMILLA = [
  {
    id: "BIT-0001",
    fechaHora: "2026-11-25 08:07",
    usuario: "T-01 (Tesorería)",
    accion: "Carga multibanco",
    cuenta: "Banorte ***11",
    empresa: "Sierra",
    archivo: "edo_banorte_11_25nov.csv",
    estado: "Aplicada",
    movimientos: 14,
    duplicados: 0,
    folio: "CAR-0001",
    detalle: "Validación V1–V6 aprobada; lista para puente.",
  },
  {
    id: "BIT-0002",
    fechaHora: "2026-11-25 08:09",
    usuario: "T-02 (Capturista Saldos)",
    accion: "Puente al ERP",
    cuenta: "Banorte ***11",
    empresa: "Sierra",
    archivo: "edo_banorte_11_25nov.csv",
    estado: "Enviada al ERP",
    movimientos: 14,
    duplicados: 0,
    folio: "PTE-000089",
    detalle: "Insertada en ERP Tesorería (SQL Server) ordenada por fecha.",
  },
  {
    id: "BIT-0003",
    fechaHora: "2026-11-25 08:17",
    usuario: "T-01 (Tesorería)",
    accion: "Validación previa (V3)",
    cuenta: "Banorte ***22",
    empresa: "Cumbre",
    archivo: "banorte_22_incompleto.csv",
    estado: "Rechazada",
    movimientos: 0,
    duplicados: 0,
    folio: "REJ-0001",
    detalle: "Bloqueo temprano: saldo final no cuadra (-$1,450.00).",
  },
  {
    id: "BIT-0004",
    fechaHora: "2026-11-25 08:31",
    usuario: "T-02 (Capturista Saldos)",
    accion: "Validación previa (V4)",
    cuenta: "Scotiabank ***03",
    empresa: "Pradera",
    archivo: "scotia_03_rezago.csv",
    estado: "Rechazada",
    movimientos: 0,
    duplicados: 0,
    folio: "REJ-0002",
    detalle: "Bloqueo temprano: movimiento anterior al cierre confirmado.",
  },
  {
    id: "BIT-0005",
    fechaHora: "2026-11-25 09:05",
    usuario: "T-02 (Capturista Saldos)",
    accion: "Puente al ERP",
    cuenta: "Banregio ***07",
    empresa: "Cumbre",
    archivo: "banregio_07_25nov.csv",
    estado: "Enviada al ERP",
    movimientos: 6,
    duplicados: 1,
    folio: "PTE-000090",
    detalle: "1 duplicado omitido en V6; 6 movimientos ordenados en ERP.",
  },
];

/**
 * Registros de muestra iniciales en la tabla ERP Tesorería para demostrar continuidad.
 */
export const ERP_MOVIMIENTOS_SEMILLA = [
  {
    folio: "PTE-000089",
    empresa: "Sierra",
    cuentaMascara: "Banorte ***11",
    fecha: "2026-11-25",
    descripcion: "SPEI RECIBIDO CLIENTE INDUSTRIAL",
    referencia: "FAC-5001",
    cargo: 0,
    abono: 28400.00,
    saldoCorrido: 274200.00,
  },
  {
    folio: "PTE-000090",
    empresa: "Cumbre",
    cuentaMascara: "Banregio ***07",
    fecha: "2026-11-25",
    descripcion: "DEPOSITO CLIENTE AUTOPARTES NORTE",
    referencia: "FAC-5012",
    cargo: 0,
    abono: 15800.00,
    saldoCorrido: 107000.00,
  },
];

/**
 * Definiciones oficiales de los 6 KPIs del proyecto para la tabla del tablero.
 */
export const DEFINICIONES_KPI = [
  {
    id: "KPI1",
    nombre: "Cuentas cargadas antes de las 9:30 (Cobertura al corte)",
    tipo: "Leading",
    formula: "(Cuentas activas cargadas y validadas antes de las 9:30 ÷ 35) × 100",
    fuente: "Bitácora de cargas en Saldos",
    frecuencia: "Diaria",
    base: "Sin medición formal hoy (línea base en las 2 primeras semanas del piloto)",
    meta: "≥ 95% global; 100% en las 25 de Banorte",
    paraQueSirve: "Asegura que Tesorería y Dirección decidan pagos del día con saldos completos y oportunos.",
  },
  {
    id: "KPI2",
    nombre: "Tasa de desfase",
    tipo: "Lagging",
    formula: "(Movimientos cargados con ≥ 1 día de atraso ÷ Total de movimientos) × 100",
    fuente: "Fecha de operación bancaria vs fecha de carga en Saldos / ERP",
    frecuencia: "Semanal",
    base: "77.2% ERP / 80.0% sitio (máximo histórico: 38 días)",
    meta: "≤ 15% y 0 cuentas con > 2 días",
    paraQueSirve: "Mide si se eliminó el rezago de captura que distorsiona liquidez y conciliación.",
  },
  {
    id: "KPI3",
    nombre: "Conciliación automática",
    tipo: "Lagging",
    formula: "(Movimientos conciliados por reglas R1–R2 ÷ Total del periodo) × 100",
    fuente: "Motor de reglas en SQL Server (procedimientos almacenados)",
    frecuencia: "Semanal / Mensual",
    base: "0% (21,689 conciliaciones manuales entre 25 usuarios)",
    meta: "≥ 80%",
    paraQueSirve: "Libera horas del equipo de CxC para enfocarse solo en partidas con diferencia real.",
  },
  {
    id: "KPI4",
    nombre: "Partidas en diferencias > 7 días",
    tipo: "Lagging",
    formula: "(Movimientos sin conciliar con antigüedad > 7 días ÷ Total del periodo) × 100",
    fuente: "Bandeja de diferencias CxC",
    frecuencia: "Semanal",
    base: "25.1%",
    meta: "≤ 5%",
    paraQueSirve: "Controla la cartera atorada y evita saldos de clientes desactualizados al cierre.",
  },
  {
    id: "KPI5",
    nombre: "Saldos corregidos a mano por Sistemas + borradores abiertos > 48 h",
    tipo: "Lagging",
    formula: "Conteo mensual de reconstrucciones manuales de saldo + borradores abiertos > 48 h",
    fuente: "Bitácora de Sistemas y tabla de borradores en ERP Tesorería",
    frecuencia: "Mensual",
    base: "3 cuentas reconstruidas (sep-oct 2026) + 693 borradores atorados",
    meta: "0 saldos reconstruidos; < 10 borradores",
    paraQueSirve: "Garantiza integridad del saldo corrido en SQL Server sin intervención correctiva de Sistemas.",
  },
  {
    id: "KPI6",
    nombre: "Bloqueo temprano de errores",
    tipo: "Leading",
    formula: "(Archivos con error frenados en carga ÷ Total de archivos con error) × 100",
    fuente: "Motor de validación previa V1–V5 en Saldos",
    frecuencia: "Diaria / Mensual",
    base: "0% (los archivos erróneos entraban directo y rompían saldos)",
    meta: "100% antes del puente al ERP",
    paraQueSirve: "Impide que registros 0/0, fechas atrasadas o saldos rotos contaminen el ERP.",
  },
];
