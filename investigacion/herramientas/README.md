# Generar el lector HTML de SABI64

El lector reúne la investigación Markdown en un único archivo, `../web/index.html`. El resultado incluye sus estilos y JavaScript, usa fuentes del sistema y se puede abrir sin servidor ni conexión. Las referencias externas requieren conexión cuando se visitan.

La edición actual incluye los capítulos 00–11, la guía de lectura, la explicación de los ejemplos de ensamblador y la bibliografía. El código C, las salidas `.s` y sus metadatos permanecen como archivos enlazados del repositorio.

**Fuente de verdad:** los documentos Markdown de `investigacion/`. No edites a mano el contenido generado en `web/index.html`.

## Requisitos e instalación

Necesitas Node.js 20 o posterior y npm. La única dependencia del generador es `marked`, fijada a la versión **17.0.5**, sin dependencias de ejecución adicionales.

Desde la raíz del repositorio:

```sh
npm --prefix investigacion/herramientas install --ignore-scripts
node investigacion/herramientas/generar-html.mjs
```

La instalación necesita acceso al registro de npm la primera vez. La generación posterior es local. `node_modules/` queda excluido mediante `.gitignore`.

El generador resuelve los documentos a partir de `import.meta.url`. Puede ejecutarse desde cualquier directorio usando su ruta absoluta:

```sh
node /ruta/al/repositorio/investigacion/herramientas/generar-html.mjs
```

## Comprobar que el HTML está actualizado

```sh
node investigacion/herramientas/generar-html.mjs --check
```

La comprobación vuelve a derivar el documento y lo compara con el archivo generado. Termina con código distinto de cero si falta el HTML, difiere de sus fuentes, falta un capítulo o un enlace interno apunta a un destino inexistente.

La salida es determinista para las mismas fuentes, estilos, script y versión de `marked`: no incorpora la hora de generación. El pie muestra una huella SHA-256 abreviada del conjunto ordenado de archivos Markdown.

## Archivos y comportamiento

- `generar-html.mjs`: orden de capítulos, transformación Markdown, anchors y plantilla HTML.
- `../web/lector.css`: diseño de lectura, adaptación móvil y reglas de impresión.
- `../web/lector.js`: búsqueda local, limpieza de filtros, índice y progreso de lectura.
- `../web/index.html`: salida autónoma que se comparte o abre en el navegador.

Para cambiar el diseño, modifica CSS o JavaScript y regenera el HTML. Esos dos archivos se incrustan en la salida; no se cargan mediante `fetch`, CDN ni solicitudes separadas.

La búsqueda compara todos los términos con títulos y texto completo, sin distinguir mayúsculas ni acentos. Filtra capítulos y entradas del índice; incluye un botón para limpiar y un aviso cuando no hay resultados. `Escape` limpia el campo. Seguir un enlace interno hacia un capítulo filtrado restaura el texto completo.

La impresión incluye **todos los capítulos**, aunque haya una búsqueda activa. El índice, las herramientas y los avisos de búsqueda se ocultan. Sin JavaScript siguen disponibles el documento completo, sus enlaces y el índice; pueden usarse la búsqueda y la impresión del navegador.

## Enlaces y restricciones

Los enlaces entre archivos Markdown incluidos se convierten en anchors dentro del HTML. Cada heading recibe un identificador con prefijo de capítulo para evitar colisiones. Por ejemplo, `referencias/README.md#intel-sdm1` se convierte en `#cap-referencias--intel-sdm1`.

Los enlaces a otros archivos del repositorio se recalculan respecto a la ubicación de `web/index.html`; esos archivos deben acompañar al lector si se necesitan fuera del repositorio. Las referencias externas permanecen como enlaces normales. Las imágenes Markdown se presentan como enlaces explícitos, para no descargar recursos automáticamente. El HTML crudo de los documentos se escapa; no se ejecutan scripts procedentes de Markdown.

La lista de capítulos se declara al comienzo de `generar-html.mjs`. Si alguno falta, el proceso informa qué archivos se necesitan y no escribe una edición parcial. Para agregar capítulos nuevos, actualiza esa lista junto con el índice de la investigación.

El lector conserva la distinción editorial del proyecto: **Borrador de investigación · Sin benchmarks ejecutados**.
