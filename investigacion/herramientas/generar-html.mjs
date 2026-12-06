#!/usr/bin/env node
/**
 * Compile the Markdown investigation into one offline HTML document.
 * Source paths are resolved from this file, independently of process.cwd().
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve, relative, sep, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Marked, Renderer } from 'marked';

const toolsDir = dirname(fileURLToPath(import.meta.url));
const sourceDir = resolve(toolsDir, '..');
const webDir = resolve(sourceDir, 'web');
const outputFile = resolve(webDir, 'index.html');
const checkOnly = process.argv.includes('--check');
const unknownArgs = process.argv.slice(2).filter((arg) => arg !== '--check');
const STATUS = 'Borrador de investigación · Sin benchmarks ejecutados';

const chapters = [
  { file: 'README.md', slug: 'inicio', label: 'Guía de lectura', number: '—' },
  { file: '00-propuesta-de-tesis.md', slug: 'propuesta-de-tesis', label: 'Propuesta de tesis', number: '00' },
  { file: '01-fundamentos.md', slug: 'fundamentos', label: 'Fundamentos', number: '01' },
  { file: '02-registros-x86-64.md', slug: 'registros-x86-64', label: 'Registros x86-64', number: '02' },
  { file: '03-registros-aarch64.md', slug: 'registros-aarch64', label: 'Registros AArch64', number: '03' },
  { file: '04-diseno-de-convencion.md', slug: 'diseno-de-convencion', label: 'Diseño de convención', number: '04' },
  { file: '05-simd-y-estado-extendido.md', slug: 'simd-y-estado-extendido', label: 'SIMD y estado extendido', number: '05' },
  { file: '06-interoperabilidad-y-toolchain.md', slug: 'interoperabilidad-y-toolchain', label: 'Interoperabilidad y toolchain', number: '06' },
  { file: '07-metodologia-experimental.md', slug: 'metodologia-experimental', label: 'Metodología experimental', number: '07' },
  { file: '08-hoja-de-ruta.md', slug: 'hoja-de-ruta', label: 'Hoja de ruta', number: '08' },
  { file: '09-decisiones-y-preguntas.md', slug: 'decisiones-y-preguntas', label: 'Decisiones y preguntas', number: '09' },
  { file: '10-retornos-empaquetados.md', slug: 'retornos-empaquetados', label: 'Retornos empaquetados', number: '10' },
  { file: '11-ideas-y-agenda-de-experimentos.md', slug: 'ideas-y-experimentos', label: 'Ideas y experimentos', number: '11' },
  { file: '12-perfil-base-dominios-y-energia.md', slug: 'perfil-base-dominios-y-energia', label: 'Perfil base, dominios y energía', number: '12' },
  { file: '13-cinco-vs-seis-argumentos-y-structs.md', slug: 'cinco-vs-seis-argumentos-y-structs', label: 'Cinco o seis argumentos y structs', number: '13' },
  { file: 'ejemplos/retornos-empaquetados/README.md', slug: 'ejemplos-retornos', label: 'Ejemplos de ensamblador', number: 'E' },
  { file: 'referencias/README.md', slug: 'referencias', label: 'Referencias', number: '↗' },
].map((chapter) => ({ ...chapter, id: `cap-${chapter.slug}` }));

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function textFromTokens(tokens = []) {
  return tokens.map((token) => {
    if (Array.isArray(token.tokens)) return textFromTokens(token.tokens);
    return token.text ?? token.raw ?? '';
  }).join('');
}

function headingSlug(text) {
  return text.toLowerCase().trim()
    .replace(/<[^>]*>/g, '')
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/\s/g, '-') || 'seccion';
}

function decodeUrlPart(part) {
  try { return decodeURIComponent(part); } catch { return part; }
}

async function readChapters() {
  const outcomes = await Promise.all(chapters.map(async (chapter) => {
    try {
      chapter.markdown = await readFile(resolve(sourceDir, chapter.file), 'utf8');
      return null;
    } catch (error) {
      if (error.code === 'ENOENT') return chapter.file;
      throw error;
    }
  }));
  const missing = outcomes.filter(Boolean);
  if (missing.length) {
    throw new Error(`Faltan ${missing.length} documentos de origen. No se ha generado un lector parcial:\n${missing.map((file) => `  - ${file}`).join('\n')}`);
  }
}

function prepareTokens() {
  const marked = new Marked({ gfm: true });
  for (const chapter of chapters) {
    const usedSlugs = new Set();
    chapter.tokens = marked.lexer(chapter.markdown);
    chapter.anchorIds = new Set([chapter.id]);
    chapter.title = chapter.label;
    let foundTitle = false;
    marked.walkTokens(chapter.tokens, (token) => {
      if (token.type !== 'heading') return;
      const plainText = textFromTokens(token.tokens);
      const baseSlug = headingSlug(plainText);
      let uniqueSlug = baseSlug;
      let occurrence = 0;
      while (usedSlugs.has(uniqueSlug)) uniqueSlug = `${baseSlug}-${++occurrence}`;
      usedSlugs.add(uniqueSlug);
      token.sabiAnchor = `${chapter.id}--${uniqueSlug}`;
      chapter.anchorIds.add(token.sabiAnchor);
      if (token.depth === 1 && !foundTitle) {
        chapter.title = plainText;
        foundTitle = true;
      }
    });
  }
}

const localLinks = [];
const chapterByPath = new Map(chapters.map((chapter) => [chapter.file, chapter]));

function rewriteLink(href, chapter) {
  const value = String(href ?? '').trim();
  if (/^(?:https?:|mailto:)/i.test(value)) return { href: value, external: true };
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return { href: '', external: false };
  const hashPosition = value.indexOf('#');
  const pathAndQuery = hashPosition < 0 ? value : value.slice(0, hashPosition);
  const fragment = hashPosition < 0 ? '' : decodeUrlPart(value.slice(hashPosition + 1));
  const sourcePath = pathAndQuery.split('?')[0];
  const targetPath = sourcePath
    ? posix.normalize(posix.join(posix.dirname(chapter.file), decodeUrlPart(sourcePath)))
    : chapter.file;
  if (targetPath === 'web/index.html') return { href: fragment ? `#${fragment}` : '#contenido', external: false };
  const targetChapter = chapterByPath.get(targetPath);
  if (targetChapter) {
    const target = fragment ? `${targetChapter.id}--${fragment}` : targetChapter.id;
    localLinks.push({ source: chapter.file, original: value, target });
    return { href: `#${target}`, external: false };
  }
  // Keep other repository-file links relative to the generated HTML location.
  const resolvedFile = resolve(sourceDir, posix.dirname(chapter.file), decodeUrlPart(sourcePath));
  const rebased = relative(webDir, resolvedFile).split(sep).join('/');
  return { href: `${rebased}${hashPosition < 0 ? '' : `#${value.slice(hashPosition + 1)}`}`, external: false };
}

function renderChapter(chapter) {
  const baseTable = new Renderer().table;
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading(token) {
        const level = Math.min(token.depth + 1, 6);
        const label = this.parser.parseInline(token.tokens);
        return `<h${level} id="${escapeHtml(token.sabiAnchor)}">${label}</h${level}>\n`;
      },
      link(token) {
        const link = rewriteLink(token.href, chapter);
        const label = this.parser.parseInline(token.tokens);
        if (!link.href) return label;
        const title = token.title ? ` title="${escapeHtml(token.title)}"` : '';
        const rel = link.external ? ' rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(link.href)}"${title}${rel}>${label}</a>`;
      },
      table(token) {
        return `<div class="table-wrap" role="region" aria-label="Tabla; desplázala horizontalmente si es necesario" tabindex="0">${baseTable.call(this, token)}</div>\n`;
      },
      // The thesis is text-first. Images become explicit links, avoiding
      // remote asset requests and keeping the offline reader self-contained.
      image(token) {
        const link = rewriteLink(token.href, chapter);
        const label = escapeHtml(token.text || 'Imagen de la fuente');
        return link.href ? `<a class="image-reference" href="${escapeHtml(link.href)}">${label} (imagen)</a>` : label;
      },
      // Repository Markdown is not an executable HTML template.
      html(token) { return escapeHtml(token.text); },
    },
  });
  const content = marked.parser(chapter.tokens);
  return `<article class="chapter" id="${chapter.id}" data-chapter data-title="${escapeHtml(chapter.title)}" aria-label="${escapeHtml(chapter.label)}">
  <div class="chapter-meta"><span>${chapter.number === '—' ? 'Antes de comenzar' : chapter.number === '↗' ? 'Fuentes y documentación' : `Capítulo ${chapter.number}`}</span><span>${escapeHtml(chapter.file)}</span></div>
  <div class="chapter-content">${content}</div>
  <a class="back-to-top" href="#contenido">Volver al comienzo <span aria-hidden="true">↑</span></a>
</article>`;
}

function validateLinks() {
  const allIds = new Set(chapters.flatMap((chapter) => [...chapter.anchorIds]));
  const broken = localLinks.filter((link) => !allIds.has(link.target));
  if (broken.length) {
    throw new Error(`Hay ${broken.length} enlaces internos sin destino. Corrige el Markdown antes de generar:\n${broken.map((link) => `  - ${link.source}: ${link.original} → #${link.target}`).join('\n')}`);
  }
}

function template({ articles, css, js, fingerprint }) {
  const toc = chapters.map((chapter) => `<li data-nav-item><a href="#${chapter.id}" data-chapter-link><span class="toc-number" aria-hidden="true">${chapter.number}</span><span>${escapeHtml(chapter.label)}</span></a></li>`).join('\n');
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#17373b">
  <meta name="description" content="Investigación de SABI64: uso de registros, convenciones de llamada, SIMD y metodología experimental. Borrador sin benchmarks ejecutados.">
  <meta name="generator" content="SABI64 generar-html.mjs; marked 17.0.5">
  <title>SABI64 — Cuaderno de investigación</title>
  <style>${css}</style>
</head>
<body>
  <a class="skip-link" href="#contenido">Saltar al documento</a>
  <div class="reading-progress" aria-hidden="true"><div id="reading-progress-fill"></div></div>
  <div class="layout">
    <aside class="sidebar" aria-label="Herramientas de lectura">
      <header class="brand">
        <a href="#contenido" class="brand-title" aria-label="SABI64, inicio del documento"><span class="brand-mark" aria-hidden="true">S</span>SABI64</a>
        <p>Cuaderno de investigación</p>
      </header>
      <div class="search-tools" data-js-only hidden>
        <label for="search-input">Buscar en el documento</label>
        <div class="search-field"><input id="search-input" type="search" maxlength="160" autocomplete="off" spellcheck="false" placeholder="Registro, tema o decisión…" aria-describedby="search-status"><button id="clear-search" type="button" aria-label="Limpiar búsqueda" disabled>×</button></div>
        <p id="search-status" class="search-status" role="status" aria-live="polite">${chapters.length} documentos disponibles.</p>
      </div>
      <details class="contents" id="contents" open>
        <summary>Contenido <span aria-hidden="true">⌄</span></summary>
        <nav aria-label="Capítulos de la investigación"><ol class="toc">${toc}</ol></nav>
      </details>
      <div class="sidebar-footer">
        <button class="print-button" id="print-document" type="button" data-js-only hidden>Imprimir documento <span aria-hidden="true">↗</span></button>
        <p>Lectura sin conexión · Fuentes enlazadas</p>
      </div>
    </aside>
    <main id="contenido" tabindex="-1">
      <header class="document-header">
        <p class="eyebrow">Silicon ABI · SABI64</p>
        <h1>Diseñar desde<br>el hardware.</h1>
        <p class="lead">Registros, convenciones de llamada y un método para poner las decisiones a prueba.</p>
        <p class="research-status"><span class="status-dot" aria-hidden="true"></span>${STATUS}</p>
        <div class="document-facts"><span>${chapters.length} documentos</span><span>Fuentes primarias</span><span>Hipótesis verificables</span></div>
      </header>
      <noscript><p class="no-script">Puedes leer todos los capítulos y usar el índice sin JavaScript. Para buscar en el texto utiliza la búsqueda del navegador; para imprimir, su menú de impresión.</p></noscript>
      <section class="empty-state" id="empty-state" aria-labelledby="empty-heading" hidden>
        <span class="empty-symbol" aria-hidden="true">∅</span>
        <h2 id="empty-heading">Sin resultados</h2>
        <p>No encontramos documentos que contengan todos los términos. Prueba con una palabra más corta o vuelve al texto completo.</p>
        <button class="text-button" type="button" id="empty-clear-search">Limpiar búsqueda</button>
      </section>
      <div id="chapters">${articles}</div>
      <footer class="document-footer">
        <p><strong>SABI64</strong> · ${STATUS}</p>
        <p>Edición HTML derivada de los documentos Markdown. Huella de las fuentes: <code>${fingerprint}</code>.</p>
        <a href="#contenido">Volver al comienzo ↑</a>
      </footer>
    </main>
  </div>
  <script>${js}</script>
</body>
</html>
`;
}

async function main() {
  if (unknownArgs.length) throw new Error(`Argumentos desconocidos: ${unknownArgs.join(' ')}. Uso: node generar-html.mjs [--check]`);
  await readChapters();
  prepareTokens();
  const articles = chapters.map(renderChapter).join('\n');
  validateLinks();
  const [css, js] = await Promise.all([
    readFile(resolve(webDir, 'lector.css'), 'utf8'),
    readFile(resolve(webDir, 'lector.js'), 'utf8'),
  ]);
  const fingerprint = createHash('sha256')
    .update(chapters.map((chapter) => `${chapter.file}\0${chapter.markdown}`).join('\0'))
    .digest('hex').slice(0, 16);
  const html = template({ articles, css, js, fingerprint });
  if (checkOnly) {
    const current = await readFile(outputFile, 'utf8').catch((error) => {
      if (error.code === 'ENOENT') throw new Error('No existe web/index.html. Ejecuta el generador sin --check.');
      throw error;
    });
    if (current !== html) throw new Error('web/index.html no coincide con sus fuentes. Ejecuta el generador sin --check.');
    console.log(`[SABI64] Lector actualizado: ${chapters.length} documentos; enlaces internos válidos; fuentes ${fingerprint}.`);
    return;
  }
  await mkdir(webDir, { recursive: true });
  await writeFile(outputFile, html, 'utf8');
  console.log(`[SABI64] Generado ${outputFile}`);
  console.log(`[SABI64] ${chapters.length} documentos; enlaces internos válidos; fuentes ${fingerprint}.`);
}

main().catch((error) => {
  console.error(`[SABI64] ${error.message}`);
  process.exitCode = 1;
});
