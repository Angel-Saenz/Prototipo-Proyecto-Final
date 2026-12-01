/**
 * Configuración global y parámetros base del prototipo Ruta B.
 * Grupo Sierra Norte — Proyecto Final MBTI2601.
 */

export const EMPRESAS = ["Sierra", "Cumbre", "Valle", "Pradera"];

/**
 * Devuelve el nombre visible de la razón social.
 * @param {string} empresa Clave interna de la empresa.
 * @returns {string} Nombre visible.
 */
export function getNombreEmpresa(empresa) {
  return empresa;
}

export const FECHA_OPERATIVA = "2026-11-25";
export const FECHA_OPERATIVA_ETIQUETA = "25-nov-2026";
export const HORAS_SIMULADAS = ["08:30", "09:00", "09:30", "13:00"];
export const HORA_SIMULADA_DEFAULT = "09:30";

export const PARAMETROS_DEFAULT = {
  ventanaDias: 3,
  toleranciaCentavos: 0.01,
  horaCorte: "09:30",
  umbralSinMovimientoHoras: 48,
};

/**
 * Catálogo de bancos soportados (5 bancos + 1 cuenta de inversión).
 */
export const BANCOS = [
  "Banorte",
  "Banregio",
  "Scotiabank",
  "Santander",
  "BBVA",
  "Inversión",
];

/**
 * Roles disponibles en el selector superior (sin login real) y sus permisos.
 */
export const ROLES = {
  tesoreria: {
    id: "tesoreria",
    nombre: "Tesorería (T-01)",
    usuarioEtiqueta: "T-01 (Tesorería)",
    descripcion: "Auxiliar de Tesorería: carga estados de cuenta y vigila el semáforo de cobertura.",
    rutas: ["inicio", "cargar", "cobertura", "bitacora"],
    puedeCargar: true,
    puedeEnviarErp: false,
    puedeConciliar: false,
    puedeResolverDiferencias: false,
    puedeEditarParametros: false,
    bitacoraSoloLectura: true,
  },
  capturista: {
    id: "capturista",
    nombre: "Capturista (T-02)",
    usuarioEtiqueta: "T-02 (Capturista Saldos)",
    descripcion: "Capturista del sitio de Saldos: valida archivos, envía al ERP y consulta cobertura.",
    rutas: ["inicio", "cargar", "puente", "cobertura", "bitacora"],
    puedeCargar: true,
    puedeEnviarErp: true,
    puedeConciliar: false,
    puedeResolverDiferencias: false,
    puedeEditarParametros: false,
    bitacoraSoloLectura: false,
  },
  cxc: {
    id: "cxc",
    nombre: "CxC",
    usuarioEtiqueta: "CxC (Crédito y Cobranza)",
    descripcion: "Equipo de CxC: revisa resultados de conciliación y resuelve la bandeja de diferencias.",
    rutas: ["inicio", "conciliacion", "diferencias"],
    puedeCargar: false,
    puedeEnviarErp: false,
    puedeConciliar: false,
    puedeResolverDiferencias: true,
    puedeEditarParametros: false,
    bitacoraSoloLectura: true,
  },
  finanzas: {
    id: "finanzas",
    nombre: "Finanzas / Dirección",
    usuarioEtiqueta: "Finanzas / Dirección",
    descripcion: "Gestora / Finanzas y Dirección General: consulta cobertura, tablero ejecutivo y bitácora.",
    rutas: ["inicio", "cobertura", "tablero", "bitacora"],
    puedeCargar: false,
    puedeEnviarErp: false,
    puedeConciliar: false,
    puedeResolverDiferencias: false,
    puedeEditarParametros: false,
    bitacoraSoloLectura: true,
  },
  sistemas: {
    id: "sistemas",
    nombre: "Sistemas (S-01)",
    usuarioEtiqueta: "S-01 (Sistemas)",
    descripcion: "Administrador técnico y autor del proyecto: acceso completo a todos los módulos y parámetros.",
    rutas: [
      "inicio",
      "cargar",
      "puente",
      "cobertura",
      "conciliacion",
      "diferencias",
      "tablero",
      "bitacora",
      "parametros",
    ],
    puedeCargar: true,
    puedeEnviarErp: true,
    puedeConciliar: true,
    puedeResolverDiferencias: true,
    puedeEditarParametros: true,
    bitacoraSoloLectura: false,
  },
};

export const ROL_DEFAULT = "sistemas";

/**
 * Metadata de navegación para las 9 pantallas (0..8).
 */
export const VISTAS_META = [
  {
    id: "inicio",
    numero: "0",
    nombreCorto: "Inicio",
    titulo: "El proyecto en 1 minuto",
    punto: "Visión general de la Ruta B (A1–A6): de la doble captura al flujo unificado",
  },
  {
    id: "cargar",
    numero: "1",
    nombreCorto: "Carga y validación",
    titulo: "Carga multibanco y validación previa",
    punto: "Demuestra A1 (carga única), A2 (validación de saldo y filtro de duplicados) y A3 (registro con ID único).",
  },
  {
    id: "puente",
    numero: "2",
    nombreCorto: "Puente al ERP",
    titulo: "Puente ordenado al ERP (Tesorería)",
    punto: "Demuestra A4: inserción ordenada por fecha en SQL Server con folio de trazabilidad y recálculo de saldo corrido.",
  },
  {
    id: "cobertura",
    numero: "3",
    nombreCorto: "Semáforo 9:30",
    titulo: "Semáforo de cobertura y alerta 9:30",
    punto: "Demuestra A6: monitoreo de las 35 cuentas activas, distinción de cuentas sin movimiento 48 h y correo de alerta 9:30.",
  },
  {
    id: "conciliacion",
    numero: "4",
    nombreCorto: "Conciliación",
    titulo: "Motor de reglas de conciliación",
    punto: "Demuestra A5: ejecución de reglas R1–R4 en SQL Server (~80% automático y transparencia de regla aplicada).",
  },
  {
    id: "diferencias",
    numero: "5",
    nombreCorto: "Diferencias CxC",
    titulo: "Bandeja de diferencias para CxC",
    punto: "Demuestra A5 (gestión de excepciones ~20%): priorización por monto descendente, asignación y solicitud de ficha.",
  },
  {
    id: "tablero",
    numero: "6",
    nombreCorto: "Tablero ejecutivo",
    titulo: "Tablero ejecutivo de liquidez y KPIs (prototipo de la vista en Power BI)",
    punto: "Demuestra A6: seguimiento de los 6 KPIs, proyección del piloto y simulación de escenarios críticos.",
  },
  {
    id: "bitacora",
    numero: "7",
    nombreCorto: "Bitácora",
    titulo: "Bitácora e historial de auditoría",
    punto: "Demuestra A3: trazabilidad completa de cargas, rechazos, envíos al ERP, conciliaciones y acciones de CxC.",
  },
  {
    id: "parametros",
    numero: "8",
    nombreCorto: "Parámetros",
    titulo: "Parámetros de control y reglas",
    punto: "Demuestra gobernanza técnica de A2, A5 y A6 con re-evaluación inmediata en el prototipo.",
  },
];

/**
 * Escenarios críticos del Tablero Ejecutivo.
 */
export const ESCENARIOS_CRITICOS = {
  normal: {
    id: "normal",
    nombre: "Operación normal (25-nov-2026)",
    resumen: "Operación diaria regular con datos del corte en curso.",
    decision: "Mantener seguimiento habitual de la cuenta Banorte pendiente antes de emitir pagos.",
    cargasDelDia: 34,
    archivosBloqueadosExtra: 0,
    desfasePctOverride: null,
    coberturaOverride: null,
    conciliacionOverride: null,
  },
  cierre_mes: {
    id: "cierre_mes",
    nombre: "E1 · Cierre de mes (181 cargas)",
    resumen:
      "Pico de 181 cargas en un solo día (promedio normal: 36). El candado V2–V5 frena 10 archivos incompletos o descuadrados antes de entrar al ERP.",
    decision:
      "Repartir las cargas por banco y razón social entre T-01, T-03 y T-04; priorizar Banorte antes de las 9:30 para no frenar cierres de CxC.",
    cargasDelDia: 181,
    archivosBloqueadosExtra: 10,
    desfasePctOverride: 13.8,
    coberturaOverride: null,
    conciliacionOverride: null,
  },
  caida_banorte: {
    id: "caida_banorte",
    nombre: "E2 · Caída del portal de Banorte",
    resumen:
      "Banorte concentra 25 de 35 cuentas (~90% del volumen transaccional). Sin acceso al portal, la cobertura cae a 28.6% y la liquidez confirmada queda incompleta por empresa.",
    decision:
      "No girar transferencias ni programar pagos usando saldos parciales; activar protocolo de contingencia con Tesorería y confirmar manualmente solo operaciones críticas con el ejecutivo bancario.",
    cargasDelDia: 10,
    archivosBloqueadosExtra: 0,
    desfasePctOverride: 28.4,
    coberturaOverride: {
      totalCargadas: 10,
      banorteCargadas: 0,
      liquidezSinConfirmarPct: {
        Sierra: 88,
        Cumbre: 91,
        Valle: 93,
        Pradera: 86,
      },
    },
    conciliacionOverride: null,
  },
  conciliacion_baja: {
    id: "conciliacion_baja",
    nombre: "E3 · Conciliación automática < 70%",
    resumen:
      "La tasa automática cae a 64.0% por un lote atípico de depósitos SPEI sin referencia ni RFC capturado.",
    decision:
      "CxC prioriza la bandeja de diferencias por monto descendente para liberar cobranza clave y Sistemas (S-01) revisa si algún banco modificó el formato o posición de la referencia en el estado de cuenta.",
    cargasDelDia: 35,
    archivosBloqueadosExtra: 0,
    desfasePctOverride: null,
    coberturaOverride: null,
    conciliacionOverride: 64.0,
  },
};

/**
 * Formatea un monto en pesos mexicanos.
 * @param {number} valor Monto numérico.
 * @returns {string} Monto formateado (ej. "$125,400.00").
 */
export function formatMoneda(valor) {
  const num = Number(valor || 0);
  return num.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Formatea un porcentaje a un decimal.
 * @param {number} valor Porcentaje numérico.
 * @returns {string} Ej. "80.0%".
 */
export function formatPct(valor) {
  return `${Number(valor || 0).toFixed(1)}%`;
}

/**
 * Escapa caracteres especiales para inserción segura en HTML.
 * @param {string} texto Cadena original.
 * @returns {string} Cadena escapada.
 */
export function escapeHtml(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Limita la visibilidad del número de cuenta manteniendo solo la máscara.
 * @param {object} cuenta Objeto cuenta.
 * @returns {string} Ej. "Banorte ***14".
 */
export function formatCuentaCorta(cuenta) {
  return cuenta ? cuenta.mascara : "";
}
