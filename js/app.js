/**
 * Router SPA por hash y controlador principal de la aplicación Ruta B.
 */

import {
  HORAS_SIMULADAS,
  ROLES,
  VISTAS_META,
  escapeHtml,
} from "./config.js";
import {
  CASOS_PRUEBA_DEF,
  cambiarRolEnEstado,
  cargarEstado,
  guardarEstado,
  reiniciarEstadoDemo,
} from "./state.js";
import { renderGuiaPanel } from "./guia.js";
import { renderInicio } from "./views/inicio.js";
import { renderCargar } from "./views/cargar.js";
import { renderPuente } from "./views/puente.js";
import { renderCobertura } from "./views/cobertura.js";
import { renderConciliacion } from "./views/conciliacion.js";
import { renderDiferencias } from "./views/diferencias.js";
import { renderTablero } from "./views/tablero.js";
import { renderBitacora } from "./views/bitacora.js";
import { renderParametros } from "./views/parametros.js";

const RENDERIZADORES = {
  inicio: renderInicio,
  cargar: renderCargar,
  puente: renderPuente,
  cobertura: renderCobertura,
  conciliacion: renderConciliacion,
  diferencias: renderDiferencias,
  tablero: renderTablero,
  bitacora: renderBitacora,
  parametros: renderParametros,
};

const ICONO_SOL = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>`;
const ICONO_LUNA = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>`;

let state = cargarEstado();
let menuMovilAbierto = false;

// Respetar preferencia de color del sistema operativo solo en el primer ingreso sin estado previo
try {
  const existeGuardado = Boolean(globalThis.localStorage?.getItem("prototipo_ruta_b_v3"));
  if (!existeGuardado && globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    state.tema = "dark";
  }
} catch {
  // Ignorar si localStorage o matchMedia no están disponibles
}

/**
 * Parsea el hash actual (ej. "#/cargar?cuenta=BNT-31").
 */
function parsearHash() {
  const raw = window.location.hash || "#/inicio";
  const sinNumeral = raw.replace(/^#\/?/, "");
  const [rutaParte, queryParte] = sinNumeral.split("?");
  const ruta = RENDERIZADORES[rutaParte] ? rutaParte : "inicio";
  const queryParams = {};
  if (queryParte) {
    const usp = new URLSearchParams(queryParte);
    for (const [k, v] of usp.entries()) {
      queryParams[k] = v;
    }
  }
  return { ruta, queryParams };
}

function navegar(ruta, params = {}) {
  const usp = new URLSearchParams(params);
  const qs = usp.toString();
  const nuevoHash = qs ? `#/${ruta}?${qs}` : `#/${ruta}`;
  menuMovilAbierto = false;
  if (window.location.hash === nuevoHash) {
    renderizarTodo();
  } else {
    window.location.hash = nuevoHash;
  }
}

function aplicarTema() {
  const tema = state.tema === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", tema);
  const btnTema = document.getElementById("btn-tema");
  if (btnTema) {
    btnTema.innerHTML = tema === "dark" ? ICONO_SOL : ICONO_LUNA;
    btnTema.setAttribute("aria-label", tema === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    btnTema.setAttribute("aria-pressed", tema === "dark" ? "true" : "false");
  }
}

function actualizarEstadoMenuMovil() {
  const nav = document.getElementById("app-nav");
  const controles = document.getElementById("topbar-controles");
  const btnMenu = document.getElementById("btn-menu-movil");
  nav?.classList.toggle("abierto", menuMovilAbierto);
  controles?.classList.toggle("abierto", menuMovilAbierto);
  btnMenu?.setAttribute("aria-expanded", menuMovilAbierto ? "true" : "false");
}

function renderControlesHeader() {
  const selRol = document.getElementById("select-rol");
  if (selRol) {
    selRol.innerHTML = Object.values(ROLES)
      .map(
        (r) =>
          `<option value="${escapeHtml(r.id)}" ${r.id === state.rolActual ? "selected" : ""}>${escapeHtml(r.nombre)}</option>`
      )
      .join("");
  }

  const selHora = document.getElementById("select-hora");
  if (selHora) {
    selHora.innerHTML = HORAS_SIMULADAS.map((h) => {
      const etiqueta = h.startsWith("0") ? h.slice(1) : h;
      return `<option value="${h}" ${h === state.horaSimulada ? "selected" : ""}>${etiqueta} h</option>`;
    }).join("");
  }

  const badgeGuia = document.getElementById("badge-guia-progreso");
  if (badgeGuia) {
    const cumplidos = CASOS_PRUEBA_DEF.filter((d) => state.pruebas[d.id]?.cumplido).length;
    badgeGuia.textContent = `${cumplidos}/${CASOS_PRUEBA_DEF.length}`;
  }
}

function renderNavegacion(rutaActiva) {
  const nav = document.getElementById("app-nav");
  if (!nav) return;

  const rol = ROLES[state.rolActual];
  const vistasPermitidas = VISTAS_META.filter((v) => rol.rutas.includes(v.id));

  actualizarEstadoMenuMovil();
  nav.innerHTML = `
    <div class="nav-rol-linea">Rol: ${escapeHtml(rol.nombre)}</div>
    <ul class="nav-lista">
      ${vistasPermitidas
        .map((v) => {
          const activa = v.id === rutaActiva;
          return `
            <li>
              <a href="#/${v.id}" class="nav-link ${activa ? "activa" : ""}" ${activa ? 'aria-current="page"' : ""}>
                <span class="nav-num">${escapeHtml(v.numero)}</span>
                <span>${escapeHtml(v.nombreCorto)}</span>
              </a>
            </li>
          `;
        })
        .join("")}
    </ul>
  `;

  nav.querySelectorAll(".nav-link").forEach((a) => {
    a.addEventListener("click", () => {
      menuMovilAbierto = false;
      actualizarEstadoMenuMovil();
    });
  });
}

function renderGuiaDrawer() {
  const drawer = document.getElementById("guia-drawer");
  const backdrop = document.getElementById("guia-backdrop");
  if (!drawer) return;

  drawer.classList.toggle("abierta", Boolean(state.guiaAbierta));
  drawer.setAttribute("aria-hidden", state.guiaAbierta ? "false" : "true");
  backdrop?.classList.toggle("visible", Boolean(state.guiaAbierta));

  if (state.guiaAbierta) {
    renderGuiaPanel(drawer, state, {
      onNavegar: (ruta) => navegar(ruta),
      onCerrar: () => {
        state.guiaAbierta = false;
        guardarEstado(state);
        renderGuiaDrawer();
      },
    });
  }
}

function renderizarTodo() {
  const { ruta, queryParams } = parsearHash();
  aplicarTema();
  renderControlesHeader();
  renderNavegacion(ruta);
  renderGuiaDrawer();

  const main = document.getElementById("app-view");
  if (!main) return;

  const renderFn = RENDERIZADORES[ruta] || renderInicio;
  renderFn(main, state, {
    queryParams,
    navegar,
    rerender: renderizarTodo,
    abrirGuia: () => {
      state.guiaAbierta = true;
      guardarEstado(state);
      renderGuiaDrawer();
    },
  });
}

function inicializarEventosGlobales() {
  document.getElementById("select-rol")?.addEventListener("change", (e) => {
    cambiarRolEnEstado(state, e.target.value);
    menuMovilAbierto = false;
    renderizarTodo();
  });

  document.getElementById("select-hora")?.addEventListener("change", (e) => {
    state.horaSimulada = e.target.value;
    guardarEstado(state);
    renderizarTodo();
  });

  document.getElementById("btn-tema")?.addEventListener("click", () => {
    state.tema = state.tema === "dark" ? "light" : "dark";
    guardarEstado(state);
    renderizarTodo();
  });

  document.getElementById("btn-toggle-guia")?.addEventListener("click", () => {
    state.guiaAbierta = !state.guiaAbierta;
    menuMovilAbierto = false;
    guardarEstado(state);
    actualizarEstadoMenuMovil();
    renderGuiaDrawer();
  });

  document.getElementById("guia-backdrop")?.addEventListener("click", () => {
    state.guiaAbierta = false;
    guardarEstado(state);
    renderGuiaDrawer();
  });

  document.getElementById("btn-reiniciar-demo")?.addEventListener("click", () => {
    state = reiniciarEstadoDemo();
    menuMovilAbierto = false;
    window.location.hash = "#/inicio";
    renderizarTodo();
  });

  document.getElementById("btn-menu-movil")?.addEventListener("click", () => {
    menuMovilAbierto = !menuMovilAbierto;
    actualizarEstadoMenuMovil();
  });

  window.addEventListener("hashchange", renderizarTodo);
}

function iniciarAplicacion() {
  inicializarEventosGlobales();
  if (!window.location.hash) {
    window.location.hash = "#/inicio";
  }
  renderizarTodo();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarAplicacion);
} else {
  iniciarAplicacion();
}
