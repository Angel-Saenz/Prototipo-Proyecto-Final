# Prototipo Web Estático · Ruta B (MBTI2601)

> **Aviso de confidencialidad:** Prototipo académico. Caso inspirado en una empresa real; nombres, cuentas, clientes, RFC y montos son ficticios por confidencialidad. No está conectado a sistemas productivos ni a portales bancarios reales.

Prototipo funcional sin backend para el Proyecto Final de la materia **MBTI2601 "Transformación digital en las organizaciones"** (Tecmilenio), basado en el caso ficticio de **Grupo Sierra Norte** (norte de México).

---

## Alcance: qué ya opera hoy vs qué propone la Ruta B

- **Lo que ya opera en la empresa (avance actual):**
  - Hoy la empresa carga los estados de cuenta en un sitio de saldos que detecta algunos errores, pero solo avisa y permite guardar. La Ruta B convierte esa validación en bloqueo (V2–V5).
- **Lo que propone este proyecto ("Ruta B", puntos A1–A6):**
  - **A1 · Carga única:** Saldos queda como única puerta de entrada; la captura manual en ERP Tesorería (SQL Server) se deshabilita.
  - **A2 · Validación previa (V1–V6):** Verifica catálogo activo, saldo inicial vs cierre anterior, cuadre aritmético (`saldo_inicial + abonos − cargos = saldo_final`), fechas dentro de ventana permitida, bloqueo de importes `0/0` y filtro de duplicados.
  - **A3 · Guardado con ID único y bitácora:** Trazabilidad completa de cargas, rechazos y acciones de CxC.
  - **A4 · Puente ordenado al ERP:** Inserta movimientos ordenados cronológicamente en ERP Tesorería con folio `PTE-XXXXXX` y recálculo de saldo corrido.
  - **A5 · Motor de reglas de conciliación (SQL Server) y Bandeja CxC:** Aplica reglas `R1`–`R4` (~80% automático; nunca concilia solo un empate de importe `R3`) y prioriza la bandeja de diferencias por monto descendente.
  - **A6 · Semáforo, alerta 9:30 y tablero ejecutivo:** Monitorea las 35 cuentas activas (distinguiendo cuentas sin movimiento 48 h), genera alerta por correo a las 9:30 y proyecta los 6 KPIs (en producción conectado a Power BI).
  - *Nota:* El piloto del esquema completo arranca en **enero 2027**; las series históricas mostradas en las gráficas corresponden a una simulación proyectada.

---

## Cómo usar la Guía de Demostración (PF-01 a PF-09)

1. Haz clic en **"Iniciar guía de demostración"** (pantalla de Inicio) o en **"Guía"** en la barra superior.
2. Ejecuta los casos **PF-01 a PF-09** en orden usando el botón `"Ir a pantalla"` de cada fila.
3. Cada caso se marcará automáticamente al cumplirse el resultado esperado en el prototipo.
4. Al terminar, presiona **"Descargar resultados de pruebas (CSV)"** para obtener el archivo `resultados_pruebas_pf01_pf09.csv` como evidencia para tu informe.
5. Si deseas volver a empezar desde cero en cualquier momento, pulsa **"Reiniciar demo"**.

---

## Formato de los archivos CSV (`samples/*.csv`)

Todos los archivos de entrada siguen esta estructura de dos encabezados:

- **Fila 1 (metadatos de control):**
  `cuenta,<mascara>,saldo_inicial,<monto>,saldo_final,<monto>`
- **Fila 2 (columnas de movimientos):**
  `fecha,descripcion,referencia,cargo,abono`
- **Filas 3 en adelante:** movimientos con fecha `YYYY-MM-DD`.

Archivos incluidos en `samples/`:
1. `samples/ok_banorte_14.csv`: Cuadra aritméticamente (V1–V6) con 6 movimientos válidos en fechas mezcladas para probar reordenamiento en el ERP.
2. `samples/saldo_roto_banorte_14.csv`: Los movimientos no explican el `saldo_final` declarado; dispara **rechazo por V3**.
3. `samples/fecha_atrasada_scotia_02.csv`: Incluye un movimiento (`2026-11-18`) anterior al último cierre confirmado (`2026-11-24`); dispara **rechazo por V4**.
4. `samples/recarga_cierre_banorte_14.csv`: Contiene los mismos 6 movimientos de `ok_banorte_14.csv` más 3 movimientos nuevos; demuestra el filtro **V6 (6 duplicados omitidos, 3 nuevos)**.

---

## Prueba en local

> **Importante:** No abras `index.html` con doble clic (`file://`), porque los módulos ES de JavaScript (`type="module"`) requieren servirse por HTTP.

En la carpeta raíz del proyecto ejecuta:

```bash
python -m http.server 8000
```

Luego abre en tu navegador: `http://localhost:8000`

> **Nota para Windows:** En algunos equipos Windows, `python -m http.server` puede leer del registro de Windows el tipo MIME `text/plain` para archivos `.js`, haciendo que el navegador bloquee los módulos ES (`type="module"`). En GitHub Pages los archivos `.js` siempre se sirven con `application/javascript`; si te ocurre en Windows al probar en local, sirve con Node (`npx serve` o un servidor que fuerce `.js -> application/javascript`) o registra `mimetypes.add_type('application/javascript', '.js')` en Python.

---

## Publicación en GitHub Pages (repositorio público)

1. Sube todos los archivos a la rama `main` del repositorio público (incluidos `.nojekyll` y `robots.txt`).
2. Ve a **Settings → Pages → Build and deployment → Source: "Deploy from a branch"** → selecciona la rama **`main`**, carpeta **`/ (root)`** → **Save**.
3. Espera 1–2 minutos y abre el enlace publicado (`https://angel-saenz.github.io/Prototipo-Proyecto-Final/`).

---

**Autor:** Angel Eliud Saenz Torres · Matrícula `07325244` · MBTI2601 · Proyecto Final
